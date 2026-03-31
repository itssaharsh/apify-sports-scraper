export type MatchStatus = 'LIVE' | 'HT' | 'FT';

export interface MatchScore {
  league: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  minute: number;
  status: MatchStatus;
  timestamp: string;
}

export interface AggregatedScores {
  generatedAt: string;
  source: string;
  confidence: 'high' | 'medium' | 'low';
  flags: string[];
  matches: MatchScore[];
}
