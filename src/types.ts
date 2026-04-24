export type Suit = 'S' | 'H' | 'D' | 'C';
export type Rank = 'A' | 'K' | 'Q' | 'J' | 'T' | '9' | '8' | '7' | '6' | '5' | '4' | '3' | '2';

export interface Card {
  rank: Rank;
  suit: Suit;
}

export type ActionType = 'check' | 'bet33' | 'bet75';

export interface GTOStrategy {
  check: number;
  bet33: number;
  bet75: number;
}

export interface TrainingResult {
  strategy: GTOStrategy;
  evLoss: number;
  grade: 'perfect' | 'good' | 'leak';
  userAction: ActionType;
}

export interface HistoryItem {
  hand: Card[];
  board: Card[];
  result: TrainingResult;
  timestamp: number;
}

export interface SessionStats {
  total: number;
  streak: number;
  maxStreak: number;
  avgEvLoss: number;
  perfectCount: number;
  goodCount: number;
  leakCount: number;
  history: HistoryItem[];
}
