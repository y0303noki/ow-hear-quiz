import { readFileSync } from "fs";

const quizData = JSON.parse(readFileSync("./data/quiz-data.json", "utf8"));
const questions = quizData.questions;
const heroes = quizData.heroes;
const questionMap = Object.fromEntries(questions.map((q) => [q.id, q]));

const ORDER = ["q1", "q12", "q4", "q5", "q6", "q11", "q7", "q9", "q13", "q10"];
const M64 = BigInt(2) ** BigInt(64) - BigInt(1);
const SAMPLE = 50000;

function splitmix(x) {
  x = (x + BigInt("0x9E3779B97F4A7C15")) & M64;
  let z = x;
  z = ((z ^ (z >> BigInt(30))) * BigInt("0xBF58476D1CE4E5B9")) & M64;
  z = ((z ^ (z >> BigInt(27))) * BigInt("0x94D049BB133111EB")) & M64;
  return z ^ (z >> BigInt(31));
}

function scoreQuiz(answers) {
  const answerMap = Object.fromEntries(answers.map((a) => [a.questionId, a]));
  const scores = Object.fromEntries(heroes.map((h) => [h.id, 0]));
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

  const heroIndices = Object.fromEntries(heroes.map((h, i) => [h.id, i]));
  return [...heroes].sort((a, b) => {
    if (scores[a.id] !== scores[b.id]) return scores[b.id] - scores[a.id];
    const tbA = splitmix(
      (seed + splitmix(BigInt(heroIndices[a.id] * 7919 + 12345) & M64)) & M64
    );
    const tbB = splitmix(
      (seed + splitmix(BigInt(heroIndices[b.id] * 7919 + 12345) & M64)) & M64
    );
    return Number(tbB >> BigInt(11)) - Number(tbA >> BigInt(11));
  });
}

function runCheck(label, sampleSize) {
  let seed = 42;
  const random = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  const counts = Object.fromEntries(heroes.map((h) => [h.id, 0]));
  for (let i = 0; i < sampleSize; i++) {
    const answers = [];
    for (const qid of ORDER) {
      const choices = questionMap[qid].choices.map((c) => c.id);
      const choiceId = choices[Math.floor(random() * choices.length)];
      answers.push({ questionId: qid, choiceId });
    }
    counts[scoreQuiz(answers)[0].id]++;
  }

  const stats = heroes
    .map((h) => ({
      name: h.name_ja,
      pct: (counts[h.id] / sampleSize) * 100,
      count: counts[h.id],
    }))
    .sort((a, b) => b.pct - a.pct);

  const min = stats[stats.length - 1];
  const max = stats[0];
  const zero = stats.filter((s) => s.count === 0);
  console.log(`\n${label}`);
  console.log(`  min ${min.name} ${min.pct.toFixed(2)}%  max ${max.name} ${max.pct.toFixed(2)}%`);
  console.log(`  unreachable: ${zero.length}`);
  return { min: min.pct, max: max.pct, zero: zero.length };
}

console.log("Balance compare (combined Q1, 9Q)");
runCheck("9Q combined role×type", SAMPLE);
