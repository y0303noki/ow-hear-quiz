import fs from 'fs';
import { scoreQuiz } from './app/lib/scorer.ts';

const data = JSON.parse(fs.readFileSync('data/quiz-data.json', 'utf-8'));
const ORDER = ["q1", "q12", "q4", "q5", "q6", "q11", "q7", "q9", "q13", "q10"];

const questionChoices = {};
for (const qid of ORDER) {
  const q = data.questions.find(q => q.id === qid);
  questionChoices[qid] = q.choices.map(c => c.id);
}

console.log('=== Exhaustive Balance Check ===\n');
console.log('Question choices:');
for (const qid of ORDER) {
  console.log(`  ${qid}: ${questionChoices[qid].length} choices`);
}

const totalCombinations = ORDER.reduce((acc, qid) => acc * questionChoices[qid].length, 1);
console.log(`\nTotal combinations: ${totalCombinations.toLocaleString()}\n`);

if (totalCombinations > 5000000) {
  console.log('⚠️  Too many combinations, falling back to sampling...');
  process.exit(1);
}

console.log('Running exhaustive enumeration...\n');

const firstPlaceCount = {};
const roleFirstPlace = { duelist: {}, initiator: {}, controller: {}, sentinel: {} };

let checked = 0;
const startTime = Date.now();

function enumerate(index, answers) {
  if (index === ORDER.length) {
    const result = scoreQuiz(answers);
    const winner = result.top3[0]?.id;
    if (winner) {
      firstPlaceCount[winner] = (firstPlaceCount[winner] || 0) + 1;
      
      // Track by Q1 role
      const q1Choice = answers.find(a => a.questionId === 'q1')?.choiceId;
      if (q1Choice && roleFirstPlace[q1Choice]) {
        roleFirstPlace[q1Choice][winner] = (roleFirstPlace[q1Choice][winner] || 0) + 1;
      }
    }
    
    checked++;
    if (checked % 50000 === 0) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      const pct = ((checked / totalCombinations) * 100).toFixed(1);
      process.stdout.write(`\r  Progress: ${checked.toLocaleString()} / ${totalCombinations.toLocaleString()} (${pct}%) - ${elapsed}s`);
    }
    return;
  }
  
  const qid = ORDER[index];
  for (const choiceId of questionChoices[qid]) {
    enumerate(index + 1, [...answers, { questionId: qid, choiceId, choiceLabel: choiceId }]);
  }
}

enumerate(0, []);

console.log('\n\n=== Results ===\n');

const sortedHeroes = Object.entries(firstPlaceCount)
  .sort((a, b) => b[1] - a[1])
  .map(([id, count]) => {
    const hero = data.heroes.find(h => h.id === id);
    return { id, name: hero.name_ja, count, percent: (count / totalCombinations * 100).toFixed(2) };
  });

const unreachable = data.heroes.filter(h => !firstPlaceCount[h.id]);

if (unreachable.length > 0) {
  console.log('❌ UNREACHABLE HEROES:');
  for (const hero of unreachable) {
    console.log(`  - ${hero.name_ja} (${hero.id})`);
  }
  console.log();
} else {
  console.log('✓ All 54 heroes are reachable as 1st place\n');
}

console.log(`Distribution (1位率):`);
console.log(`  Min: ${sortedHeroes[sortedHeroes.length - 1].percent}% (${sortedHeroes[sortedHeroes.length - 1].name})`);
console.log(`  Max: ${sortedHeroes[0].percent}% (${sortedHeroes[0].name})`);
console.log();

console.log('Full distribution:');
for (const hero of sortedHeroes) {
  const bar = '█'.repeat(Math.round(hero.percent * 2));
  console.log(`${hero.name.padEnd(14)} ${hero.percent.padStart(5)}%  ${bar}`);
}

console.log('\n=== Top 5 Most Frequent #1 by Role ===\n');
for (const role of ['duelist', 'initiator', 'controller', 'sentinel']) {
  const roleData = roleFirstPlace[role];
  const sorted = Object.entries(roleData)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => {
      const hero = data.heroes.find(h => h.id === id);
      const roleTotal = Object.values(roleData).reduce((a, b) => a + b, 0);
      return { name: hero.name_ja, percent: (count / roleTotal * 100).toFixed(1) };
    });
  
  console.log(`${role}:`);
  for (const h of sorted) {
    console.log(`  ${h.name.padEnd(16)} ${h.percent.padStart(5)}%`);
  }
  console.log();
}

console.log(`\nTotal time: ${((Date.now() - startTime) / 1000).toFixed(1)}s`);
console.log(`Combinations checked: ${checked.toLocaleString()}`);
