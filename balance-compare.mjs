import { readFileSync } from "fs";

const quizData = JSON.parse(readFileSync("./data/quiz-data.json", "utf8"));
const questions = quizData.questions;
const heroes = quizData.heroes;
const questionMap = Object.fromEntries(questions.map((q) => [q.id, q]));

const M64 = BigInt(2) ** BigInt(64) - BigInt(1);

function splitmix(x) {
  x = (x + BigInt("0x9E3779B97F4A7C15")) & M64;
  let z = x;
  z = ((z ^ (z >> BigInt(30))) * BigInt("0xBF58476D1CE4E5B9")) & M64;
  z = ((z ^ (z >> BigInt(27))) * BigInt("0x94D049BB133111EB")) & M64;
  return z ^ (z >> BigInt(31));
}

function resolveQ2(role, ans) {
  const q2 = questionMap["q2"];
  if (!q2.branches) return { index: -1, option: null };
  const branch = q2.branches[role];
  if (!branch) return { index: -1, option: null };
  const shown = branch.agent_options;
  for (let i = 0; i < shown.length; i++) {
    if (shown[i].id === ans || shown[i].agents.includes(ans)) {
      return { index: i, option: shown[i] };
    }
  }
  return { index: -1, option: null };
}

function scoreQuiz(answers, order) {
  const answerMap = {};
  answers.forEach((a) => {
    answerMap[a.questionId] = a;
  });

  const scores = {};
  heroes.forEach((h) => {
    scores[h.id] = 0;
  });

  let seed = BigInt(0);

  for (const qid of order) {
    const ans = answerMap[qid];
    if (!ans) continue;

    const q = questionMap[qid];
    if (!q) continue;
    let choiceScores = {};
    let choiceIndex = 0;

    if (qid === "q2") {
      const q1ans = answerMap["q1"];
      if (!q1ans) continue;
      const { index, option } = resolveQ2(q1ans.choiceId, ans.choiceId);
      if (option) {
        choiceScores = option.scores;
        choiceIndex = index;
      }
    } else if (q.choices) {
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

  const sorted = [...heroes].sort((a, b) => {
    if (scores[a.id] !== scores[b.id]) return scores[b.id] - scores[a.id];
    const tbA = splitmix(
      (seed + splitmix(BigInt(heroIndices[a.id] * 7919 + 12345) & M64)) & M64
    );
    const tbB = splitmix(
      (seed + splitmix(BigInt(heroIndices[b.id] * 7919 + 12345) & M64)) & M64
    );
    return Number(tbB >> BigInt(11)) - Number(tbA >> BigInt(11));
  });

  return sorted[0].id;
}

function generateSampleCombinations(order, sampleSize = 10000) {
  let seed = 42;
  function random() {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  }

  const combinations = [];
  for (let i = 0; i < sampleSize; i++) {
    const answers = [];
    let q1Choice = null;
    for (const qid of order) {
      const q = questionMap[qid];
      if (!q) continue;
      if (qid === "q1") {
        const choice = q.choices[Math.floor(random() * q.choices.length)];
        q1Choice = choice.id;
        answers.push({ questionId: qid, choiceId: choice.id });
      } else if (qid === "q2") {
        const branch = q.branches[q1Choice];
        const opts = branch.agent_options;
        const choice = opts[Math.floor(random() * opts.length)];
        answers.push({ questionId: qid, choiceId: choice.id });
      } else if (q.choices) {
        const choice = q.choices[Math.floor(random() * q.choices.length)];
        answers.push({ questionId: qid, choiceId: choice.id });
      }
    }
    combinations.push(answers);
  }
  return combinations;
}

function runCheck(label, order, sampleSize = 10000) {
  console.log(`\n${"=".repeat(60)}`);
  console.log(label);
  console.log("=".repeat(60));

  const combinations = generateSampleCombinations(order, sampleSize);
  const firstPlaceCounts = Object.fromEntries(heroes.map((h) => [h.id, 0]));

  for (const answers of combinations) {
    const winner = scoreQuiz(answers, order);
    firstPlaceCounts[winner]++;
  }

  const stats = heroes
    .map((h) => ({
      id: h.id,
      name: h.name_ja,
      count: firstPlaceCounts[h.id],
      pct: (firstPlaceCounts[h.id] / sampleSize) * 100,
    }))
    .sort((a, b) => b.count - a.count);

  console.log("\nTop 10:");
  stats.slice(0, 10).forEach((s, i) =>
    console.log(`  ${i + 1}. ${s.name}: ${s.count} (${s.pct.toFixed(2)}%)`)
  );
  console.log("\nBottom 10:");
  stats
    .slice(-10)
    .reverse()
    .forEach((s, i) =>
      console.log(`  ${i + 1}. ${s.name}: ${s.count} (${s.pct.toFixed(2)}%)`)
    );

  const unreachable = stats.filter((s) => s.count === 0);
  const min = stats[stats.length - 1];
  const max = stats[0];
  console.log(`\nMin: ${min.name} ${min.pct.toFixed(2)}%`);
  console.log(`Max: ${max.name} ${max.pct.toFixed(2)}%`);
  console.log(
    unreachable.length === 0
      ? "✓ All heroes reachable as 1st"
      : `⚠️ Unreachable: ${unreachable.map((s) => s.name).join(", ")}`
  );
  return { stats, unreachable, min, max };
}

const SAMPLE = 50000;
const order = ["q1", "q2", "q12", "q4", "q5", "q6", "q11", "q7", "q9", "q10"];
const result = runCheck("10Q (q3/q8 removed, q12 weight=7)", order, SAMPLE);

console.log("\nSUMMARY");
console.log(
  `min=${result.min.pct.toFixed(2)}% max=${result.max.pct.toFixed(2)}% unreachable=${result.unreachable.length}`
);
