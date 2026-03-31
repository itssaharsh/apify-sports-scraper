const fs = require('fs');
const path = require('path');

function loadScores() {
  const scoresPath = path.join(__dirname, '..', 'output', 'live-scores.json');
  return JSON.parse(fs.readFileSync(scoresPath, 'utf8'));
}

function deriveInsights(matches) {
  return matches.map((m) => {
    const diff = Math.abs(m.homeScore - m.awayScore);

    let category = 'normal';
    if (m.minute >= 75 && diff <= 1) category = 'late-close-game';
    if (m.minute >= 80 && m.homeScore === m.awayScore) category = 'late-draw';
    if (m.minute < 20 && diff >= 2) category = 'early-dominance';

    return {
      fixture: `${m.homeTeam} vs ${m.awayTeam}`,
      score: `${m.homeScore}-${m.awayScore}`,
      minute: m.minute,
      category,
      recommendation:
        category === 'late-close-game'
          ? 'Send high-priority notification'
          : category === 'late-draw'
            ? 'Mark as potential upset watch'
            : 'No action',
    };
  });
}

function run() {
  console.log('=== BUILDING SPORTS INSIGHTS ===\n');

  const data = loadScores();
  const matches = data.matches || [];
  const insights = deriveInsights(matches);

  insights.forEach((i) => {
    console.log(`${i.fixture} (${i.score}, ${i.minute}')`);
    console.log(`  - Category: ${i.category}`);
    console.log(`  - Action: ${i.recommendation}\n`);
  });

  const output = {
    success: true,
    generatedAt: new Date().toISOString(),
    insightCount: insights.length,
    insights,
  };

  const outputPath = path.join(__dirname, '..', 'output', 'insights-latest.json');
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));

  console.log('Saved insights to output/insights-latest.json');
  console.log('\n=== INSIGHTS BUILD COMPLETED ===');
}

run();
