import { ActionType, Card, GTOStrategy, Rank, TrainingResult } from '../types';
import { getRankValue } from './poker';

export function getHandCategory(hand: Card[], board: Card[]): string {
  const allCards = [...hand, ...board];
  const ranks = allCards.map(c => c.rank);
  
  // Simplified logic for MVP:
  // Check if hand has Top Pair or better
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

export function getGTOStrategy(hand: Card[], board: Card[]): GTOStrategy {
  const category = getHandCategory(hand, board);
  
  // Simple heuristic mapping
  switch (category) {
    case 'TopPairPlus':
      return { check: 0.2, bet33: 0.5, bet75: 0.3 };
    case 'MediumValue':
      return { check: 0.6, bet33: 0.3, bet75: 0.1 };
    default:
      return { check: 0.4, bet33: 0.2, bet75: 0.4 }; // Polarization
  }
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
