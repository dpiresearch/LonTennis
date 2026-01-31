
export interface StrokeAnalysis {
  strokeName: string;
  score: number;
  pros: string[];
  cons: string[];
  mechanics: {
    preparation: string;
    contactPoint: string;
    followThrough: string;
  };
  visualAidPrompt: string;
  youtubeLink?: string;
}

export interface TacticalAdvice {
  situation: string;
  advice: string;
  impact: string;
}

export interface RecommendedDrill {
  title: string;
  description: string;
  focus: string;
  visualAidPrompt: string;
}

export interface TennisAnalysis {
  overview: string;
  gameType: 'Singles' | 'Doubles' | 'Practice';
  cameraPerspective: string; // Ground, Side, Baseline, Elevated, etc.
  overallScore: number;
  strokeAnalysis: StrokeAnalysis[];
  tactics: TacticalAdvice[];
  drills: RecommendedDrill[];
  keyActionItems: string[];
}

export type AnalysisStep = 'idle' | 'reading' | 'uploading' | 'analyzing' | 'complete' | 'error';
export type AppView = 'home' | 'sessions' | 'drills';

export interface AnalysisState {
  isAnalyzing: boolean;
  step: AnalysisStep;
  result: TennisAnalysis | null;
  error: string | null;
  videoUrl: string | null;
  youtubeUrl: string | null;
  filename: string | null;
  currentView: AppView;
}
