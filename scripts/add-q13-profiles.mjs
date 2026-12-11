import { readFileSync, writeFileSync } from 'fs';

const data = JSON.parse(readFileSync('./data/quiz-data.json', 'utf8'));

// Find q13 and get the scores
const q13 = data.questions.find(q => q.id === 'q13');
const heroToChoice = {};

// Map each hero to their q13 choice based on scores
for (const choice of q13.choices) {
  for (const heroId of Object.keys(choice.scores)) {
    heroToChoice[heroId] = choice.id;
  }
}

console.log('Adding q13 to hero profiles...');
let updated = 0;

for (const hero of data.heroes) {
  if (heroToChoice[hero.id]) {
    hero.profile.q13 = heroToChoice[hero.id];
    updated++;
    console.log(`  ${hero.name_ja}: q13 = ${heroToChoice[hero.id]}`);
  } else {
    console.log(`  WARNING: ${hero.name_ja} has no q13 choice!`);
  }
}

console.log(`\nUpdated ${updated} heroes`);

writeFileSync('./data/quiz-data.json', JSON.stringify(data, null, 1));
console.log('Saved to quiz-data.json');
