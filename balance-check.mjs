import { scoreQuiz } from './app/lib/scorer.ts';
import quizData from './data/quiz-data.json' assert { type: 'json' };

const questions = quizData.questions;
const heroes = quizData.heroes;

// Get all choice options for each question
function getChoicesForQuestion(qid) {
  const q = questions.find(q => q.id === qid);
  if (!q) return [];
  
  if (qid === 'q2') {
    // Q2 is branched, return all possible choices across all branches
    const allChoices = [];
    for (const branch of Object.values(q.branches)) {
      for (const opt of branch.agent_options) {
        if (!allChoices.includes(opt.id)) {
          allChoices.push(opt.id);
        }
      }
    }
    return allChoices;
  }
  
  return q.choices ? q.choices.map(c => c.id) : [];
}

// Generate a deterministic sample of answer combinations
function generateSampleCombinations(sampleSize = 10000) {
  const questionOrder = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q11', 'q7', 'q8', 'q9', 'q10'];
  const combinations = [];
  
  // Use a deterministic random generator
  let seed = 42;
  function random() {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  }
  
  for (let i = 0; i < sampleSize; i++) {
    const answers = [];
    let q1Choice = null;
    
    for (const qid of questionOrder) {
      const choices = qid === 'q2' && q1Choice 
        ? getQ2ChoicesForRole(q1Choice)
        : getChoicesForQuestion(qid);
      
      if (choices.length === 0) continue;
      
      const choiceIdx = Math.floor(random() * choices.length);
      const choiceId = choices[choiceIdx];
      const q = questions.find(q => q.id === qid);
      let label = '';
      
      if (qid === 'q2' && q1Choice) {
        const branch = q.branches[q1Choice];
        const opt = branch.agent_options.find(o => o.id === choiceId);
        label = opt ? opt.label : choiceId;
      } else if (q.choices) {
        const choice = q.choices.find(c => c.id === choiceId);
        label = choice ? choice.label : choiceId;
      }
      
      answers.push({ questionId: qid, choiceId, choiceLabel: label });
      
      if (qid === 'q1') {
        q1Choice = choiceId;
      }
    }
    
    combinations.push(answers);
  }
  
  return combinations;
}

function getQ2ChoicesForRole(roleId) {
  const q2 = questions.find(q => q.id === 'q2');
  const branch = q2.branches[roleId];
  if (!branch) return [];
  return branch.agent_options.map(o => o.id);
}

// Run balance check
function runBalanceCheck(sampleSize = 10000) {
  console.log(`Running balance check with ${sampleSize} combinations...`);
  
  const firstPlaceCounts = {};
  heroes.forEach(h => {
    firstPlaceCounts[h.id] = 0;
  });
  
  const combinations = generateSampleCombinations(sampleSize);
  
  for (const answers of combinations) {
    try {
      const results = scoreQuiz(answers, 'web');
      if (results.length > 0) {
        const winner = results[0];
        firstPlaceCounts[winner.id]++;
      }
    } catch (e) {
      // Skip combinations that cause errors
    }
  }
  
  // Calculate percentages and sort
  const stats = heroes.map(h => ({
    id: h.id,
    name: h.name_ja,
    count: firstPlaceCounts[h.id],
    percentage: ((firstPlaceCounts[h.id] / sampleSize) * 100).toFixed(2)
  })).sort((a, b) => b.count - a.count);
  
  return stats;
}

// Main execution
console.log('='.repeat(60));
console.log('Balance Check: Q11 Version');
console.log('='.repeat(60));

const stats = runBalanceCheck(10000);

console.log('\nTop 5 Most Frequent (1st place):');
stats.slice(0, 5).forEach((s, i) => {
  console.log(`${i + 1}. ${s.name} (${s.id}): ${s.count} times (${s.percentage}%)`);
});

console.log('\nBottom 5 Least Frequent (1st place):');
stats.slice(-5).reverse().forEach((s, i) => {
  console.log(`${i + 1}. ${s.name} (${s.id}): ${s.count} times (${s.percentage}%)`);
});

console.log('\nRange:');
console.log(`Min: ${stats[stats.length - 1].count} (${stats[stats.length - 1].percentage}%)`);
console.log(`Max: ${stats[0].count} (${stats[0].percentage}%)`);

const unreachable = stats.filter(s => s.count === 0);
if (unreachable.length > 0) {
  console.log(`\n⚠️  Unreachable heroes (0 first places): ${unreachable.map(s => s.name).join(', ')}`);
} else {
  console.log('\n✓ All heroes are reachable as 1st place');
}

console.log('\n' + '='.repeat(60));
