import { readFileSync } from "fs";

const quizData = JSON.parse(readFileSync("./data/quiz-data.json", "utf8"));
const questions = quizData.questions;
const heroes = quizData.heroes;
const questionMap = Object.fromEntries(questions.map((q) => [q.id, q]));

const ORDER = ["q1", "q12", "q4", "q5", "q6", "q11", "q7", "q9", "q13", "q10"];
const M64 = BigInt(2) ** BigInt(64) - BigInt(1);

function splitmix(x) {
  x = (x + BigInt("0x9E3779B97F4A7C15")) & M64;
  let z = x;
  z = ((z ^ (z >> BigInt(30))) * BigInt("0xBF58476D1CE4E5B9")) & M64;
  z = ((z ^ (z >> BigInt(27))) * BigInt("0x94D049BB133111EB")) & M64;
  return z ^ (z >> BigInt(31));
}

function scoreQuiz(answers) {
  const answerMap = {};
  answers.forEach((a) => {
    answerMap[a.questionId] = a;
  });

  const scores = {};
  heroes.forEach((h) => {
    scores[h.id] = 0;
  });

  let seed = BigInt(0);

  for (const qid of ORDER) {
    const ans = answerMap[qid];
    if (!ans) continue;

    const q = questionMap[qid];
    let choiceScores = {};
    let choiceIndex = 0;

    if (q.choices) {
      const choice = q.choices.find((c) => c.id === ans.choiceId);
      if (choice) {
        choiceScores = choice.scores;
        choiceIndex = q.choices.indexOf(choice);
      }
    }

    for (const [heroId, s] of Object.entries(choiceScores)) {
      scores[heroId] += s;
    }

    seed = (seed * BigInt(31) + BigInt(choiceIndex + 1)) & M64;
  }

  const heroIndices = {};
  heroes.forEach((h, i) => {
    heroIndices[h.id] = i;
  });

  const sortedHeroes = [...heroes].sort((a, b) => {
    if (scores[a.id] !== scores[b.id]) {
      return scores[b.id] - scores[a.id];
    }
    const tbA = splitmix(
      (seed + splitmix(BigInt(heroIndices[a.id] * 7919 + 12345) & M64)) & M64
    );
    const tbB = splitmix(
      (seed + splitmix(BigInt(heroIndices[b.id] * 7919 + 12345) & M64)) & M64
    );
    return Number(tbB >> BigInt(11)) - Number(tbA >> BigInt(11));
  });

  return sortedHeroes;
}

function generateSampleCombinations(sampleSize = 10000) {
  const combinations = [];

  let seed = 42;
  function random() {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  }

  for (let i = 0; i < sampleSize; i++) {
    const answers = [];

    for (const qid of ORDER) {
      const q = questionMap[qid];
      const choices = q.choices ? q.choices.map((c) => c.id) : [];
      if (choices.length === 0) continue;

      const choiceIdx = Math.floor(random() * choices.length);
      const choiceId = choices[choiceIdx];
      answers.push({ questionId: qid, choiceId, choiceLabel: choiceId });
    }

    combinations.push(answers);
  }

  return combinations;
}

function runBalanceCheck(sampleSize = 50000) {
  console.log(`Running balance check with ${sampleSize} combinations...`);

  const firstPlaceCounts = {};
  heroes.forEach((h) => {
    firstPlaceCounts[h.id] = 0;
  });

  const combinations = generateSampleCombinations(sampleSize);

  for (const answers of combinations) {
    const results = scoreQuiz(answers);
    if (results.length > 0) {
      firstPlaceCounts[results[0].id]++;
    }
  }

  const stats = heroes
    .map((h) => ({
      id: h.id,
      name: h.name_ja,
      count: firstPlaceCounts[h.id],
      percentage: ((firstPlaceCounts[h.id] / sampleSize) * 100).toFixed(2),
    }))
    .sort((a, b) => b.count - a.count);

  return stats;
}

console.log("=".repeat(60));
console.log("Balance Check: Combined Q1 (role×type), 9 questions");
console.log("=".repeat(60));

const stats = runBalanceCheck(50000);

console.log("\nTop 5 Most Frequent (1st place):");
stats.slice(0, 5).forEach((s, i) => {
  console.log(`${i + 1}. ${s.name} (${s.id}): ${s.count} times (${s.percentage}%)`);
});

console.log("\nBottom 5 Least Frequent (1st place):");
stats.slice(-5).reverse().forEach((s, i) => {
  console.log(`${i + 1}. ${s.name} (${s.id}): ${s.count} times (${s.percentage}%)`);
});

console.log("\nRange:");
console.log(
  `Min: ${stats[stats.length - 1].count} (${stats[stats.length - 1].percentage}%)`
);
console.log(`Max: ${stats[0].count} (${stats[0].percentage}%)`);

const unreachable = stats.filter((s) => s.count === 0);
if (unreachable.length > 0) {
  console.log(
    `\n⚠️  Unreachable heroes (0 first places): ${unreachable.map((s) => s.name).join(", ")}`
  );
} else {
  console.log("\n✓ All heroes are reachable as 1st place");
}

console.log("\nFull distribution:");
stats.forEach((s) => {
  console.log(`${s.name.padEnd(12)} ${s.percentage}%`);
});

console.log("\n" + "=".repeat(60));
