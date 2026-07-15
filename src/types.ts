export type TradingPersonaType = 'Revenge' | 'FOMO' | 'Overconfident' | 'Fearful' | 'Perfectionist' | 'ADHD';

export interface UserProfile {
  name: string;
  isGuest: boolean;
  onboarded: boolean;
  primaryPersona: TradingPersonaType;
  maxDailyLoss: number;
  maxConsecutiveLosses: number;
  maxTradesPerSession: number;
  contractSigned: boolean;
  contractSignedDate?: string;
  hasExtensionInstalled: boolean;
  xp?: number;
  level?: number;
  streak?: number;
  shields?: number;
  achievements?: string[];
}

export interface MorningCheck {
  id: string;
  date: string;
  sleepHours: number;
  mentalClarity: number; // 1 to 10
  stressLevel: number; // 1 to 10
  heartRateResting: number;
  morningPlanReady: boolean;
  notes: string;
  readinessScore: number; // calculated 0-100
}

export interface EmotionalCheckin {
  id: string;
  timestamp: string;
  greed: number; // 1-10
  fear: number; // 1-10
  frustration: number; // 1-10
  impulsivity: number; // 1-10
  triggerSource: 'Manual' | 'Pre-Trade' | 'Post-Trade' | 'Loss-Threshold';
  notes?: string;
}

export interface SessionLog {
  id: string;
  startTime: string;
  endTime?: string;
  status: 'active' | 'cooldown' | 'completed';
  initialReadinessScore: number;
  contractRules: string[];
  totalTrades: number;
  wins: number;
  losses: number;
  netProfitLoss: number;
  emotionalChecks: EmotionalCheckin[];
  cooldownTriggered: boolean;
  cooldownCount: number;
  reflectionNotes?: string;
  aiCoachingFeedback?: string;
  decisionQualityScore?: number; // 1-100
}

export interface TradeEntry {
  id: string;
  timestamp: string;
  pairSymbol: string;
  action: 'BUY' | 'SELL';
  size: number;
  entryPrice: number;
  exitPrice?: number;
  profitLoss?: number;
  emotionalStateBefore: number; // 1-10
  plannedSetup: boolean;
  notes?: string;
}
