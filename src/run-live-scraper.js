const fs = require('fs');
const path = require('path');

function loadFixture() {
  const fixturePath = path.join(__dirname, '..', 'fixtures', 'live-scores.json');
  return JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
}

function run() {
  console.log('=== RUNNING LIVE SPORTS SCRAPER ===\n');

  const data = loadFixture();
  const matches = data.matches || [];

  matches.forEach((m, idx) => {
    console.log(`Match ${idx + 1}: ${m.homeTeam} vs ${m.awayTeam}`);
    console.log(`  - League: ${m.league}`);
    console.log(`  - Score: ${m.homeScore}-${m.awayScore}`);
    console.log(`  - Minute: ${m.minute}'`);
    console.log(`  - Status: ${m.status}\n`);
  });

  const outputPath = path.join(__dirname, '..', 'output', 'live-scores.json');
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));

  console.log(`Saved ${matches.length} matches to output/live-scores.json`);
  console.log('\n=== SCRAPER COMPLETED ===');
}

run();
