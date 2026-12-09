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

function generateCombinations(order, sampleSize) {
  const combinations = [];
  let seed = 42;
  function random() {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  }
  for (let i = 0; i < sampleSize; i++) {
    const answers = [];
    let q1Choice = null;
    for (const qid of order) {
      const q = questionMap[qid];
      let choices = [];
      if (qid === "q2" && q1Choice) {
        const branch = q.branches[q1Choice];
        if (branch) choices = branch.agent_options.map((o) => o.id);
      } else if (q.choices) {
        choices = q.choices.map((c) => c.id);
      }
      if (!choices.length) continue;
      const choiceId = choices[Math.floor(random() * choices.length)];
      answers.push({ questionId: qid, choiceId, choiceLabel: choiceId });
      if (qid === "q1") q1Choice = choiceId;
    }
    combinations.push(answers);
  }
  return combinations;
}

function runCheck(label, order, sampleSize = 10000) {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`${label}`);
  console.log(`order: ${order.join(",")}`);
  console.log("=".repeat(60));
  const counts = {};
  heroes.forEach((h) => {
    counts[h.id] = 0;
  });
  for (const answers of generateCombinations(order, sampleSize)) {
    counts[scoreQuiz(answers, order)[0].id]++;
  }
  const stats = heroes
    .map((h) => ({
      id: h.id,
      name: h.name_ja,
      count: counts[h.id],
      pct: (counts[h.id] / sampleSize) * 100,
    }))
    .sort((a, b) => b.count - a.count);

  console.log("\nTop 5:");
  stats.slice(0, 5).forEach((s, i) =>
    console.log(`  ${i + 1}. ${s.name}: ${s.count} (${s.pct.toFixed(2)}%)`)
  );
  console.log("\nBottom 5:");
  stats
    .slice(-5)
    .reverse()
    .forEach((s, i) =>
      console.log(`  ${i + 1}. ${s.name}: ${s.count} (${s.pct.toFixed(2)}%)`)
    );
  console.log(
    `\nMin: ${stats[stats.length - 1].count} (${stats[stats.length - 1].pct.toFixed(2)}%)`
  );
  console.log(`Max: ${stats[0].count} (${stats[0].pct.toFixed(2)}%)`);
  const unreachable = stats.filter((s) => s.count === 0);
  console.log(
    unreachable.length === 0
      ? "✓ All heroes reachable as 1st"
      : `⚠️ Unreachable: ${unreachable.map((s) => s.name).join(", ")}`
  );
  return stats;
}

const SAMPLE = 10000;
const beforeOrder = [
  "q1", "q2", "q3", "q4", "q5", "q6", "q11", "q7", "q8", "q9", "q10",
];
const afterOrder = [
  "q1", "q2", "q12", "q3", "q4", "q5", "q6", "q11", "q7", "q8", "q9", "q10",
];

const before = runCheck("BEFORE (current main, no q12)", beforeOrder, SAMPLE);
const after = runCheck("AFTER (with q12)", afterOrder, SAMPLE);

console.log(`\n${"=".repeat(60)}`);
console.log("Biggest movers (after - before, pp)");
console.log("=".repeat(60));
const beforeMap = Object.fromEntries(before.map((s) => [s.id, s]));
const movers = after
  .map((s) => ({
    name: s.name,
    before: beforeMap[s.id].pct,
    after: s.pct,
    delta: s.pct - beforeMap[s.id].pct,
  }))
  .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

console.log("\nTop 5 gainers:");
movers
  .filter((m) => m.delta > 0)
  .slice(0, 5)
  .forEach((m, i) =>
    console.log(
      `  ${i + 1}. ${m.name}: ${m.before.toFixed(2)}% → ${m.after.toFixed(2)}% (+${m.delta.toFixed(2)}pp)`
    )
  );
console.log("\nTop 5 losers:");
movers
  .filter((m) => m.delta < 0)
  .slice(0, 5)
  .forEach((m, i) =>
    console.log(
      `  ${i + 1}. ${m.name}: ${m.before.toFixed(2)}% → ${m.after.toFixed(2)}% (${m.delta.toFixed(2)}pp)`
    )
  );
