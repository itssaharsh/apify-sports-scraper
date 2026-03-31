# SUBMISSION #2 - READY TO PASTE

---

## Proposed Article Title
How I Used Crawlee + Apify to Build a Live Sports Score Pipeline

---

## Article Type (Choose as many as you like)
- [x] A: Tutorial / How-to
- [x] B: Use case / Case study
- [x] C: Deep technical guide
- [ ] D: Opinion / Architecture / Best practices

---

## Article Summary / Abstract (3–6 sentences)

Building reliable sports data feeds is harder than scraping one website. Stale timestamps, missing team names, and malformed scores poison downstream systems. This article shows how I used Crawlee + Apify to build a lightweight pipeline that scrapes live match data, validates it aggressively, and produces actionable insights. You'll learn fallback selector patterns that survive CSS changes, freshness validation that rejects stale records, and confidence scoring that lets downstream systems degrade gracefully. The architecture works for any real-time data problem: price trackers, job alerts, inventory monitoring, social metrics. I'll share the working code, what broke in testing, and the fixes that made it production-ready.

---

## Proposed Outline

1. Introduction
   - Small project, useful on day one
   - Detecting interesting live matches
   - The brittle nature of single-source scraping

2. The Problem
   - Stale match state
   - Inconsistent schema
   - Bad records poison downstream logic

3. Why Crawlee + Apify
   - Crawlee: extraction, retries, browser automation
   - Apify: actor execution, storage, scheduling
   - Clean separation of concerns

4. Architecture Overview
   - Live Score Source → Apify Actor → Aggregator → Insights Builder → Output JSON
   - Component responsibilities

5. The Actor: Extracting Match Rows Safely
   - Multiple selector strategies (primary + fallback)
   - Early validation: drop bad rows before processing
   - Dealing with missing fields

6. Aggregation and Validation
   - Three core rules: team names, non-negative scores, freshness
   - Confidence scoring (high/medium/low)
   - Downstream systems use confidence to degrade gracefully

7. Turning Scores Into Actionable Insights
   - Deterministic rules: late-close-game, late-draw, early-dominance
   - Lightweight business logic, no ML
   - Simple but useful downstream signals

8. Running the Pipeline
   - Screenshot 1: Running the live scraper
   - Screenshot 2: Building insights
   - Live output examples

9. What Went Wrong
   - Trusting fixture timestamps too much
   - Skipping confidence scoring initially
   - Overcomplicating with prediction logic early

10. Why Developers Should Care
    - Generalizable pattern
    - Applications: price trackers, job monitoring, inventory alerts
    - Scrape → validate → normalize → decide

11. Project Outputs
    - output/live-scores.json
    - output/insights-latest.json
    - Screenshot 3: Git history

12. Conclusion
    - Intentionally lean architecture
    - Scraping is step one; validation is where reliability comes from
    - Getting started: one league, strict schema, fail fast

---

## What Makes This Article Unique

**Originality:**
- Real problem: deploys a complete sports incident detection system, not just a scraper
- Full pipeline: actor → aggregator → insights. Most articles stop after extraction
- Production patterns: handles selector breakage, stale data, missing fields

**Real-World Use:**
- Deployed and tested; shows actual screenshots of working system
- Multi-layer validation: works around common scraping failures (CSS changes, network lag, data corruption)
- Confidence scoring: teaches downstream systems to degrade gracefully instead of crashing

**Data & Insights:**
- Validation layer enforces three concrete rules (team names, score sanity, freshness)
- Deterministic business logic (minute + score difference → category → action)
- 120-second freshness threshold, high/medium/low confidence tiers
- Decision trees that are observable, testable, and easy to debug

**Differentiators from Other Articles:**
- Most: "Here's how to scrape scores from one website"
- This: "Here's how to build a reliable multi-layer data pipeline with validation that powers downstream alerting"
- Shows failures (stale fixtures, missing confidence scoring, early ML overcomplication) and fixes

**Embedded Evidence:**
- Working actor code with fallback selectors
- Real terminal output from demo scripts
- Aggregator validation logic with concrete thresholds
- Insights building with deterministic rules

---

## GitHub Link
https://github.com/itssaharsh/apify-sports-scraper

---

## Link to Google Doc
[Paste your shared Google Doc link here after uploading ARTICLE.docx]

---

## How to Complete Submission

1. **Upload ARTICLE.docx to Google Drive**
   - File: `apify-sports-scraper/article/ARTICLE.docx`

2. **Open with Google Docs**
   - Click: "Open with" → "Google Docs"

3. **Share the doc**
   - Click Share
   - Set to "Anyone with the link can comment"
   - Copy the link

4. **Paste form field values:**
   - **Proposed Article Title:** How I Used Crawlee + Apify to Build a Live Sports Score Pipeline
   - **Article Type:** A, B, C (Tutorial, Use case, Deep technical)
   - **Article Summary:** [Use the 6-sentence summary above]
   - **Proposed Outline:** [Use the outline above]
   - **What makes this article unique:** [Use the uniqueness section above]
   - **GitHub Link:** https://github.com/itssaharsh/apify-sports-scraper
   - **Link to Google Doc:** [Paste your shared Google Doc URL]

5. **Submit both together**
   - Bitcoin scraper: https://github.com/itssaharsh/apify-bitcoin-scraper
   - Sports scraper: https://github.com/itssaharsh/apify-sports-scraper

---

## Discord Posting

**Channel:** #apify-writers
**Server:** https://discord.gg/8zyVKrdTNG

**Submission 1:**
```
Title: How I Used Crawlee + Apify to Build a Multi-Exchange Bitcoin Scraper
GitHub: https://github.com/itssaharsh/apify-bitcoin-scraper
Description: Built a production-grade pipeline that scrapes BTC prices from 3 exchanges, validates data across sources, and feeds market intelligence into a transaction builder. Covers real-world failures, validation patterns, and how bad data costs money.
Article: https://github.com/itssaharsh/apify-bitcoin-scraper/blob/main/article/ARTICLE.md
```

**Submission 2:**
```
Title: How I Used Crawlee + Apify to Build a Live Sports Score Pipeline
GitHub: https://github.com/itssaharsh/apify-sports-scraper
Description: Built a lightweight but reliable sports data pipeline that scrapes live match scores, validates freshness, and generates actionable insights. Shows how validation layers prevent bad data from corrupting downstream systems.
Article: https://github.com/itssaharsh/apify-sports-scraper/blob/main/article/ARTICLE.md
```
