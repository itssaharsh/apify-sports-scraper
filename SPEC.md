# Project Spec: Live Sports Score Aggregator

## Problem
Most teams consuming live sports data rely on a single source. When one source lags, the downstream systems (alerts, widgets, odds monitors) drift.

## Solution
A lightweight pipeline using Apify + Crawlee:

1. scrape live football match data,
2. validate score/timestamp consistency,
3. normalize to a stable schema,
4. compute actionable insights (close game, late game, upset watch).

## Components
- `actors/live-scores/actor.ts`: scraping actor with fallbacks and validation.
- `src/aggregator/aggregate.ts`: schema checks, freshness checks, confidence scoring.
- `src/build-insights.js`: turns clean data into insight payloads for downstream use.

## Output schema
- `league`, `homeTeam`, `awayTeam`
- `homeScore`, `awayScore`
- `minute`, `status`, `timestamp`
- `confidence`, `flags[]`

## Success criteria
- Reject stale records older than 120 seconds.
- Reject invalid score states (negative scores, missing teams).
- Emit insights with deterministic rules.
