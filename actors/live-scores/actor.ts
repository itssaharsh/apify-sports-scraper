import { Actor } from 'apify';
import { CheerioCrawler } from 'crawlee';

type MatchRecord = {
  league: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  minute: number;
  status: 'LIVE' | 'HT' | 'FT';
  timestamp: string;
};

Actor.main(async () => {
  const output: MatchRecord[] = [];

  const crawler = new CheerioCrawler({
    maxRequestsPerCrawl: 1,
    requestHandlerTimeoutSecs: 45,
    async requestHandler({ $, request }) {
      console.log(`Scraping ${request.url}`);

      // Primary and fallback selectors to survive minor UI changes.
      const rows = $('.match-row').length ? $('.match-row') : $('[data-match-row]');

      rows.each((_idx, row) => {
        const homeTeam = $(row).find('.home-team').text().trim();
        const awayTeam = $(row).find('.away-team').text().trim();
        const scoreText = $(row).find('.score').text().trim();
        const minuteText = $(row).find('.minute').text().trim();

        const [homeScoreRaw, awayScoreRaw] = scoreText.split('-').map((s) => s.trim());
        const homeScore = Number(homeScoreRaw);
        const awayScore = Number(awayScoreRaw);
        const minute = Number(minuteText.replace(/[^0-9]/g, ''));

        if (!homeTeam || !awayTeam) return;
        if (Number.isNaN(homeScore) || Number.isNaN(awayScore)) return;

        output.push({
          league: 'Premier League',
          homeTeam,
          awayTeam,
          homeScore,
          awayScore,
          minute: Number.isNaN(minute) ? 0 : minute,
          status: 'LIVE',
          timestamp: new Date().toISOString(),
        });
      });

      if (output.length === 0) {
        throw new Error('No valid match records extracted');
      }

      await Actor.pushData(output);
      console.log(`Extracted ${output.length} matches`);
    },
    errorHandler({ request, error }) {
      console.error(`Failed ${request.url}: ${error.message}`);
    },
  });

  await crawler.run(['https://example.com/live-scores']);
});
