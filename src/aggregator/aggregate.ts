import { MatchScore, AggregatedScores } from '../types';

export class SportsAggregator {
  private readonly MAX_AGE_MS = 120 * 1000;

  aggregate(matches: MatchScore[]): AggregatedScores {
    const flags: string[] = [];

    const cleanMatches = matches.filter((m) => {
      if (!m.homeTeam || !m.awayTeam) {
        flags.push('Missing team name');
        return false;
      }
      if (m.homeScore < 0 || m.awayScore < 0) {
        flags.push(`Negative score in ${m.homeTeam} vs ${m.awayTeam}`);
        return false;
      }

      const age = Date.now() - new Date(m.timestamp).getTime();
      if (age > this.MAX_AGE_MS) {
        flags.push(`Stale record for ${m.homeTeam} vs ${m.awayTeam}`);
        return false;
      }

      return true;
    });

    let confidence: 'high' | 'medium' | 'low' = 'high';
    if (flags.length > 0) confidence = 'medium';
    if (flags.length > 3) confidence = 'low';

    return {
      generatedAt: new Date().toISOString(),
      source: 'apify-live-scores',
      confidence,
      flags,
      matches: cleanMatches,
    };
  }
}
