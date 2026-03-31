# How I Used Crawlee + Apify to Build a Live Sports Score Pipeline

## Introduction

I wanted a small side project that felt useful on day one: detect interesting live football matches and send alerts before the game ended. The obvious approach was to poll one site and parse scores, but that gets brittle fast. A tiny CSS change, one stale response, and your alerts become noise.

So I built a simple pipeline with Crawlee and Apify. It scrapes match data, validates it, normalizes it, and then generates actionable insights like "late close game" or "late draw." This article walks through what I built, what broke, and what I changed to make it reliable.

## The Problem

If you are building a sports dashboard, notification bot, or odds monitor, you need two things:

1. Fresh match state
2. Consistent schema

Most scraping examples stop after extracting text from a page. In real systems, that is where the hard part starts.

- Scores can be stale.
- Team names can be missing for one row.
- Match minute can be malformed.
- One bad record can poison downstream logic.

I wanted a setup that could reject bad data early and still produce clean outputs for downstream tools.

## Why Crawlee + Apify

I used both on purpose:

- Crawlee handles extraction, retries, and browser/page automation patterns.
- Apify handles actor execution, storage, and scheduling.

That split keeps the code clean:

```typescript
import { Actor } from 'apify';
import { CheerioCrawler } from 'crawlee';

Actor.main(async () => {
  const crawler = new CheerioCrawler({
    async requestHandler({ $, request }) {
      // extraction logic
      await Actor.pushData({ ok: true });
    },
  });

  await crawler.run(['https://example.com/live-scores']);
});
```

## Architecture

This project is intentionally small but complete:

```
Live Score Source -> Apify Actor (Crawlee) -> Aggregator -> Insights Builder -> Output JSON
```

Component boundaries:

- Actor: collects raw score rows
- Aggregator: validates freshness + score sanity
- Insights builder: maps clean match state to categories and actions

## The Actor: Extracting Match Rows Safely

The actor does not assume one selector will always work. It uses a primary selector and a fallback selector. It also drops rows that fail basic checks.

```typescript
const rows = $('.match-row').length ? $('.match-row') : $('[data-match-row]');

rows.each((_idx, row) => {
  const homeTeam = $(row).find('.home-team').text().trim();
  const awayTeam = $(row).find('.away-team').text().trim();
  const scoreText = $(row).find('.score').text().trim();

  const [homeScoreRaw, awayScoreRaw] = scoreText.split('-').map((s) => s.trim());
  const homeScore = Number(homeScoreRaw);
  const awayScore = Number(awayScoreRaw);

  if (!homeTeam || !awayTeam) return;
  if (Number.isNaN(homeScore) || Number.isNaN(awayScore)) return;

  // push valid record
});
```

That sounds basic, but dropping bad rows early saved me a lot of cleanup later.

## Aggregation and Validation

I added a tiny aggregator that enforces three rules:

1. Team names must exist
2. Scores cannot be negative
3. Record age must be less than 120 seconds

```typescript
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
```

It also emits a confidence value:

- high: no flags
- medium: some flags
- low: many flags

That confidence field is tiny, but it gives downstream systems a way to degrade gracefully.

## Turning Scores Into Actionable Insights

Raw scores are not useful by themselves. I needed lightweight business logic that could power notifications.

I used deterministic rules:

- minute >= 75 and goal difference <= 1 -> late-close-game
- minute >= 80 and tied score -> late-draw
- minute < 20 and goal difference >= 2 -> early-dominance

Example:

```javascript
if (m.minute >= 75 && diff <= 1) category = 'late-close-game';
if (m.minute >= 80 && m.homeScore === m.awayScore) category = 'late-draw';
if (m.minute < 20 && diff >= 2) category = 'early-dominance';
```

This keeps the project simple while still producing useful downstream signals.

## Running the Pipeline

### Screenshot 1: Running the Live Scraper

```
=== RUNNING LIVE SPORTS SCRAPER ===

Match 1: Arsenal vs Liverpool
  - League: Premier League
  - Score: 1-1
  - Minute: 72'
  - Status: LIVE

Match 2: Barcelona vs Atletico Madrid
  - League: La Liga
  - Score: 2-1
  - Minute: 84'
  - Status: LIVE

Match 3: Inter vs Milan
  - League: Serie A
  - Score: 0-0
  - Minute: 38'
  - Status: LIVE

Saved 3 matches to output/live-scores.json

=== SCRAPER COMPLETED ===
```

### Screenshot 2: Building Insights

```
=== BUILDING SPORTS INSIGHTS ===

Arsenal vs Liverpool (1-1, 72')
  - Category: normal
  - Action: No action

Barcelona vs Atletico Madrid (2-1, 84')
  - Category: late-close-game
  - Action: Send high-priority notification

Inter vs Milan (0-0, 38')
  - Category: normal
  - Action: No action

Saved insights to output/insights-latest.json

=== INSIGHTS BUILD COMPLETED ===
```

## What Went Wrong

### 1. I trusted fixture timestamps too much

I used static fixture timestamps and forgot they get stale quickly. The aggregator correctly flagged them as stale.

Fix: refresh timestamps when generating demo data, or use dynamic fixtures in tests.

### 2. I initially skipped confidence scoring

Without confidence, downstream consumers treated every payload as equally reliable.

Fix: add high/medium/low confidence derived from validation flags.

### 3. I almost overcomplicated it

I started adding prediction logic too early. That made testing noisy.

Fix: keep v1 deterministic and observable. Add ML later if needed.

## Why Developers Should Care

This pattern generalizes beyond sports:

- scrape data with fallback selectors,
- validate freshness and sanity,
- normalize into a strict schema,
- generate deterministic actions.

You can reuse the same architecture for price trackers, job monitoring, inventory alerts, and social metrics.

## Project Outputs

- `output/live-scores.json`: captured match data
- `output/insights-latest.json`: derived action payload

### Screenshot 3: Git History

```
c6e4aff (HEAD -> master) Initial sports scraper submission project
```

## Conclusion

This project is intentionally lean: one actor, one aggregator, one insight builder. But it solves the real problem I cared about: turning fragile scraped data into something dependable enough for alerts.

The key lesson is simple. Scraping is only step one. Validation and decision rules are where production reliability comes from.

If you want to build your own version, start with one league, keep the schema strict, and fail fast on stale or malformed records.
