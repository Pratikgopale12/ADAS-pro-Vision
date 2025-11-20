export enum SafetyLevel {
  SAFE = 'SAFE',
  CAUTION = 'CAUTION',
  DANGER = 'DANGER',
}

export interface ADASAnalysis {
  hazards: string[];
  objects: string[];
  actionRecommendation: string;
  safetyScore: number; // 0 to 100
  environmentDescription: string;
  speedLimitEstimate?: number;
}

export interface AnalysisLog extends ADASAnalysis {
  id: string;
  timestamp: number;
}

export interface ModelConfig {
  thinkingBudget?: number;
  useThinking: boolean;
}