import fs from 'fs';

const data = JSON.parse(fs.readFileSync('data/quiz-data.json', 'utf-8'));

console.log('=== Redesigning Q6 ===\n');

// Find Q6
const q6Index = data.questions.findIndex(q => q.id === 'q6');
const oldQ6 = data.questions[q6Index];

console.log('Old Q6 distribution:');
for (const choice of oldQ6.choices) {
  console.log(`  ${choice.id}: ${Object.keys(choice.scores).length} heroes`);
}

// New choice IDs and mapping
const newChoiceIds = {
  high: 'high',    // かなりうれしい - support/team (old assist)
  normal: 'normal', // まあうれしい - blend (old protect + mild)
  low: 'low'       // あまり気にしない - carry/kill (old kill)
};

// Map heroes from old choices to new choices
const heroMapping = {};

// high: all old assist heroes
const assistHeroes = Object.keys(oldQ6.choices.find(c => c.id === 'assist').scores);
for (const heroId of assistHeroes) {
  heroMapping[heroId] = 'high';
}

// low: all old kill heroes
const killHeroes = Object.keys(oldQ6.choices.find(c => c.id === 'kill').scores);
for (const heroId of killHeroes) {
  heroMapping[heroId] = 'low';
}

// normal: all old protect heroes
const protectHeroes = Object.keys(oldQ6.choices.find(c => c.id === 'protect').scores);
for (const heroId of protectHeroes) {
  heroMapping[heroId] = 'normal';
}

console.log('\nNew Q6 distribution:');
const newDistribution = { high: [], normal: [], low: [] };
for (const [heroId, newChoice] of Object.entries(heroMapping)) {
  const hero = data.heroes.find(h => h.id === heroId);
  newDistribution[newChoice].push(hero.name_ja);
}

for (const [choice, heroes] of Object.entries(newDistribution)) {
  console.log(`  ${choice}: ${heroes.length} heroes - ${heroes.slice(0, 5).join(', ')}...`);
}

// Create new Q6
const newQ6 = {
  id: 'q6',
  text: 'アシストが多い試合はうれしい？',
  weight: 11,
  choices: [
    {
      id: 'high',
      label: 'かなりうれしい',
      scores: Object.fromEntries(
        newDistribution.high.map(name => {
          const hero = data.heroes.find(h => h.name_ja === name);
          return [hero.id, 11];
        })
      ),
      reason_phrase: 'アシストが多い試合が好み'
    },
    {
      id: 'normal',
      label: 'まあうれしい',
      scores: Object.fromEntries(
        newDistribution.normal.map(name => {
          const hero = data.heroes.find(h => h.name_ja === name);
          return [hero.id, 11];
        })
      ),
      reason_phrase: 'アシストも気にしつつバランスを取る'
    },
    {
      id: 'low',
      label: 'あまり気にしない',
      scores: Object.fromEntries(
        newDistribution.low.map(name => {
          const hero = data.heroes.find(h => h.name_ja === name);
          return [hero.id, 11];
        })
      ),
      reason_phrase: 'アシストより自分でキルを取るのが好み'
    }
  ]
};

// Update Q6
data.questions[q6Index] = newQ6;

// Update hero profiles
for (const hero of data.heroes) {
  if (heroMapping[hero.id]) {
    hero.profile.q6 = heroMapping[hero.id];
  }
}

// Save
fs.writeFileSync('data/quiz-data.json', JSON.stringify(data, null, 1) + '\n');

console.log('\n✓ Q6 redesigned');
console.log('✓ All hero profiles updated');
console.log('✓ quiz-data.json saved');

// Output mapping for shareUtils
console.log('\n=== Legacy Q6 mapping for shareUtils ===');
console.log('const Q6_LEGACY_MAP = {');
console.log('  kill: "low",');
console.log('  assist: "high",');
console.log('  protect: "normal"');
console.log('};');
