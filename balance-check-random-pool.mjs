import fs from 'fs';

const data = JSON.parse(fs.readFileSync('data/quiz-data.json', 'utf-8'));
const ORDER = ["q1", "q12", "q4", "q5", "q6", "q11", "q7", "q9", "q13", "q10", "q14", "q15", "q16", "q17", "q18", "q19", "q20", "q21", "q22"];
const POOL_QUESTIONS = ["q12", "q4", "q5", "q6", "q11", "q7", "q9", "q13", "q10", "q14", "q15", "q16", "q17", "q18", "q19", "q20", "q21", "q22"];

// Fisher-Yates shuffle
function shuffleArray(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Scoring function with tie-breaking
function scoreQuiz(answers) {
  const scores = {};
  
  for (const hero of data.heroes) {
    let score = 0;
    
    for (const answer of answers) {
      const question = data.questions.find(q => q.id === answer.questionId);
      if (!question) continue;
      
      const choice = question.choices.find(c => c.id === answer.choiceId);
      if (!choice || !choice.scores) continue;
      
      if (choice.scores[hero.id]) {
        score += choice.scores[hero.id];
      }
    }
    
    scores[hero.id] = score;
  }
  
  // Tie-breaking with splitmix64
  function splitmix64(state) {
    state = BigInt.asUintN(64, state + 0x9e3779b97f4a7c15n);
    let z = state;
    z = BigInt.asUintN(64, (z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n);
    z = BigInt.asUintN(64, (z ^ (z >> 27n)) * 0x94d049bb133111ebn);
    return z ^ (z >> 31n);
  }
  
  // Build seed from answers in ORDER (only answered questions contribute)
  let seed = 0n;
  for (const qid of ORDER) {
    const answer = answers.find(a => a.questionId === qid);
    if (!answer) continue;
    
    const question = data.questions.find(q => q.id === qid);
    if (!question) continue;
    
    const choiceIndex = question.choices.findIndex(c => c.id === answer.choiceId);
    seed = BigInt.asUintN(64, seed * 31n + BigInt(choiceIndex + 1));
  }
  
  const heroesWithTiebreak = data.heroes.map((hero, i) => {
    const heroSalt = splitmix64(BigInt(i * 7919 + 12345));
    const tiebreakValue = splitmix64(seed + heroSalt);
    return {
      ...hero,
      score: scores[hero.id] || 0,
      tiebreakValue
    };
  });
  
  heroesWithTiebreak.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return Number(b.tiebreakValue - a.tiebreakValue);
  });
  
  return { top3: heroesWithTiebreak.slice(0, 3) };
}

const questionChoices = {};
for (const qid of ORDER) {
  const q = data.questions.find(q => q.id === qid);
  questionChoices[qid] = q.choices.map(c => c.id);
}

console.log('=== Random Pool Balance Check (Monte Carlo) ===\n');
console.log('Pool: 1 fixed (q1) + 9 random from 17 questions');
console.log('Total questions in pool:', POOL_QUESTIONS.length);

const MONTE_CARLO_RUNS = 200000;
console.log(`\nRunning ${MONTE_CARLO_RUNS.toLocaleString()} simulations...\n`);

const firstPlaceCount = {};
const roleFirstPlace = { duelist: {}, initiator: {}, controller: {}, sentinel: {} };

const startTime = Date.now();

for (let run = 0; run < MONTE_CARLO_RUNS; run++) {
  // Randomly select 9 questions from pool
  const selectedPool = shuffleArray(POOL_QUESTIONS).slice(0, 9);
  const selectedQuestions = ["q1", ...selectedPool];
  
  // Generate random answers
  const answers = selectedQuestions.map(qid => {
    const choices = questionChoices[qid];
    const randomChoice = choices[Math.floor(Math.random() * choices.length)];
    return { questionId: qid, choiceId: randomChoice, choiceLabel: randomChoice };
  });
  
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
  
  if ((run + 1) % 50000 === 0) {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    const rate = Math.round((run + 1) / (elapsed));
    process.stdout.write(`\r  Progress: ${(run + 1).toLocaleString()} / ${MONTE_CARLO_RUNS.toLocaleString()} (${((run + 1) / MONTE_CARLO_RUNS * 100).toFixed(1)}%) - ${elapsed}s (${rate.toLocaleString()}/s)`);
  }
}

console.log(`\r  Progress: ${MONTE_CARLO_RUNS.toLocaleString()} / ${MONTE_CARLO_RUNS.toLocaleString()} (100.0%) - ${((Date.now() - startTime) / 1000).toFixed(1)}s`);

console.log('\n\n=== Results ===\n');

const sortedHeroes = Object.entries(firstPlaceCount)
  .sort((a, b) => b[1] - a[1])
  .map(([id, count]) => {
    const hero = data.heroes.find(h => h.id === id);
    return { id, name: hero.name_ja, count, percent: (count / MONTE_CARLO_RUNS * 100).toFixed(2) };
  });

const unreachable = data.heroes.filter(h => !firstPlaceCount[h.id]);

if (unreachable.length > 0) {
  console.log('❌ UNREACHABLE HEROES:');
  for (const hero of unreachable) {
    console.log(`  - ${hero.name_ja} (${hero.id})`);
  }
  console.log();
} else {
  console.log('✅ All 54 heroes are reachable as #1 in random pool\n');
}

console.log(`Distribution (1位率):`);
console.log(`  Min: ${sortedHeroes[sortedHeroes.length - 1].percent}% (${sortedHeroes[sortedHeroes.length - 1].name})`);
console.log(`  Max: ${sortedHeroes[0].percent}% (${sortedHeroes[0].name})`);
console.log();

console.log('Full distribution:');
for (const hero of sortedHeroes) {
  const bar = '█'.repeat(Math.round(parseFloat(hero.percent) * 2));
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
console.log(`Simulations: ${MONTE_CARLO_RUNS.toLocaleString()}`);
console.log('\n✅ Balance check complete!');
