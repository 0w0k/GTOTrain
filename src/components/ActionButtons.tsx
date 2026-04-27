import React from 'react';
import { motion } from 'motion/react';
import { ActionType } from '../types';

interface ActionButtonsProps {
  onAction: (action: ActionType) => void;
  disabled?: boolean;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ onAction, disabled }) => {
  const buttonBase =
    'group flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-slate-200 bg-white px-5 py-4 text-left shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-50 sm:px-6 sm:py-5 lg:px-8 lg:py-6';

  return (
    <div className="flex flex-col space-y-4 w-full">
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => onAction('check')}
        disabled={disabled}
        className={`${buttonBase} text-[#2563EB] hover:border-[#2563EB] hover:bg-blue-50`}
      >
        <span className="text-lg font-bold sm:text-xl">Check</span>
        <span className="text-xs font-normal italic opacity-60 transition-opacity group-hover:opacity-100 sm:text-sm">Passive</span>
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => onAction('bet33')}
        disabled={disabled}
        className={`${buttonBase} text-[#16A34A] hover:border-[#16A34A] hover:bg-green-50`}
      >
        <span className="text-lg font-bold sm:text-xl">Bet 33%</span>
        <span className="text-xs font-normal italic opacity-60 transition-opacity group-hover:opacity-100 sm:text-sm">Small</span>
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => onAction('bet75')}
        disabled={disabled}
        className={`${buttonBase} text-[#DC2626] hover:border-[#DC2626] hover:bg-red-50`}
      >
        <span className="text-lg font-bold sm:text-xl">Bet 75%</span>
        <span className="text-xs font-normal italic opacity-60 transition-opacity group-hover:opacity-100 sm:text-sm">Large</span>
      </motion.button>
    </div>
  );
};
