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
  const sizeClasses = isHand ? 'w-32 h-44 rounded-2xl' : 'w-24 h-32 rounded-xl opacity-90';
  const rankClasses = isHand ? 'text-3xl top-4 left-4' : 'text-xl top-3 left-3';
  const iconClasses = isHand ? 'text-7xl' : 'text-5xl';

  if (hidden) {
    return (
      <div className={`${sizeClasses} bg-slate-100 border border-slate-200 shadow-sm flex items-center justify-center animate-pulse`}>
        <div className="w-1/2 h-1/2 border-4 border-slate-200 rounded-lg opacity-20" />
      </div>
    );
  }

  return (
    <div className={`${sizeClasses} bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-center relative transition-all hover:-translate-y-2 hover:shadow-xl`}>
      <div className={`absolute font-black leading-none ${rankClasses} ${SUIT_COLORS[card.suit]}`}>
        {card.rank}
      </div>
      <div className={`${iconClasses} ${SUIT_COLORS[card.suit]} select-none`}>
        {SUIT_ICONS[card.suit]}
      </div>
      <div className={`absolute bottom-4 right-4 font-black leading-none text-3xl rotate-180 ${isHand ? 'block' : 'hidden'} ${SUIT_COLORS[card.suit]}`}>
        {card.rank}
      </div>
    </div>
  );
};
