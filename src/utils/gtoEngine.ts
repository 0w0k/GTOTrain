import { ActionType, Card, GTOStrategy, TrainingMode, TrainingResult } from '../types';
import { getRankValue } from './poker';

type HandCategory = 'TopPairPlus' | 'MediumValue' | 'Air';

const MODE_STRATEGY_MAP: Record<TrainingMode, Record<HandCategory, GTOStrategy>> = {
  BTN_vs_BB_100BB_SRP: {
    TopPairPlus: { check: 0.15, bet33: 0.55, bet75: 0.3 },
    MediumValue: { check: 0.45, bet33: 0.4, bet75: 0.15 },
    Air: { check: 0.3, bet33: 0.45, bet75: 0.25 },
  },
  SB_vs_BB_100BB_SRP: {
    TopPairPlus: { check: 0.2, bet33: 0.5, bet75: 0.3 },
    MediumValue: { check: 0.55, bet33: 0.3, bet75: 0.15 },
    Air: { check: 0.45, bet33: 0.3, bet75: 0.25 },
  },
  CO_vs_BTN_100BB_3BET: {
    TopPairPlus: { check: 0.1, bet33: 0.35, bet75: 0.55 },
    MediumValue: { check: 0.35, bet33: 0.45, bet75: 0.2 },
    Air: { check: 0.55, bet33: 0.15, bet75: 0.3 },
  },
};

function normalizeStrategy(strategy: GTOStrategy): GTOStrategy {
  const total = strategy.check + strategy.bet33 + strategy.bet75;
  return {
    check: parseFloat((strategy.check / total).toFixed(2)),
    bet33: parseFloat((strategy.bet33 / total).toFixed(2)),
    bet75: parseFloat((strategy.bet75 / total).toFixed(2)),
  };
}

export function getHandCategory(hand: Card[], board: Card[]): HandCategory {
  const boardRanks = board.map(c => getRankValue(c.rank));
  const handRanks = hand.map(c => getRankValue(c.rank));
  const minBoardRank = Math.min(...boardRanks);
  
  const hasAce = hand.some(c => c.rank === 'A');
  const boardHasAce = board.some(c => c.rank === 'A');
  
  if (hasAce && boardHasAce) return 'TopPairPlus';
  if (handRanks.some(r => boardRanks.includes(r) && r <= minBoardRank)) return 'TopPairPlus';
  if (hand[0].rank === hand[1].rank && getRankValue(hand[0].rank) < minBoardRank) return 'TopPairPlus';
  
  if (handRanks.some(r => r <= 3)) return 'MediumValue'; // AK, AQ, AJ etc on low boards
  
  return 'Air';
}

export function getGTOStrategy(hand: Card[], board: Card[], mode: TrainingMode): GTOStrategy {
  const category = getHandCategory(hand, board);
  return normalizeStrategy(MODE_STRATEGY_MAP[mode][category]);
}

export function evaluateAction(action: ActionType, strategy: GTOStrategy): TrainingResult {
  const freq = strategy[action];
  const frequencies = [strategy.check, strategy.bet33, strategy.bet75];
  const maxFreq = Math.max(...frequencies);
  const minFreq = Math.min(...frequencies);
  
  let grade: 'perfect' | 'good' | 'leak' = 'good';
  let evLoss = 0;

  // Mock EV loss calculation: Higher frequency = less EV loss
  evLoss = Math.max(0, (maxFreq - freq) * 1.5); // Arbitrary scaling

  if (freq === maxFreq) {
    grade = 'perfect';
  } else if (freq === minFreq) {
    grade = 'leak';
  } else {
    grade = 'good';
  }

  return {
    strategy,
    evLoss: parseFloat(evLoss.toFixed(2)),
    grade,
    userAction: action
  };
}
