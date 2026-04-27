import React from 'react';
import { Card as CardType } from '../types';

interface CardProps {
  card: CardType;
  hidden?: boolean;
  type?: 'hand' | 'board';
}

const SUIT_ICONS: Record<string, string> = {
  S: '♠',
  H: '♥',
  D: '♦',
  C: '♣'
};

const SUIT_COLORS: Record<string, string> = {
  S: 'text-slate-900',
  H: 'text-red-600',
  D: 'text-red-600',
  C: 'text-slate-900'
};

export const Card: React.FC<CardProps> = ({ card, hidden, type = 'hand' }) => {
  const isHand = type === 'hand';
  const sizeClasses = isHand
    ? 'h-32 w-24 rounded-xl sm:h-40 sm:w-28 sm:rounded-2xl xl:h-44 xl:w-32'
    : 'h-24 w-[4.5rem] rounded-xl opacity-90 sm:h-28 sm:w-20 xl:h-32 xl:w-24';
  const rankClasses = isHand
    ? 'left-3 top-3 text-2xl sm:left-4 sm:top-4 sm:text-3xl'
    : 'left-2.5 top-2.5 text-lg sm:left-3 sm:top-3 sm:text-xl';
  const iconClasses = isHand ? 'text-5xl sm:text-6xl xl:text-7xl' : 'text-4xl sm:text-[2.75rem] xl:text-5xl';
  const cornerClasses = isHand
    ? 'bottom-3 right-3 text-2xl sm:bottom-4 sm:right-4 sm:text-3xl'
    : 'hidden';

  if (hidden) {
    return (
      <div className={`${sizeClasses} bg-slate-100 border border-slate-200 shadow-sm flex items-center justify-center animate-pulse`}>
        <div className="w-1/2 h-1/2 border-4 border-slate-200 rounded-lg opacity-20" />
      </div>
    );
  }

  return (
    <div className={`${sizeClasses} relative flex flex-col items-center justify-center border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl sm:hover:-translate-y-2`}>
      <div className={`absolute font-black leading-none ${rankClasses} ${SUIT_COLORS[card.suit]}`}>
        {card.rank}
      </div>
      <div className={`${iconClasses} ${SUIT_COLORS[card.suit]} select-none`}>
        {SUIT_ICONS[card.suit]}
      </div>
      <div className={`absolute rotate-180 font-black leading-none ${cornerClasses} ${SUIT_COLORS[card.suit]}`}>
        {card.rank}
      </div>
    </div>
  );
};
