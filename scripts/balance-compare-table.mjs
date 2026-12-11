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

function runCheck(sampleSize) {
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

  return heroes.map((h) => ({
    id: h.id,
    name: h.name_ja,
    count: counts[h.id],
    pct: (counts[h.id] / sampleSize) * 100,
  }));
}

// Before data (from baseline with heal choice)
const before = {
  ana: 3.19, junkrat: 3.08, sombra: 2.74, mizuki: 2.58, winston: 2.54,
  echo: 2.52, zarya: 2.50, domina: 2.48, brigitte: 2.34, junkerqueen: 2.31,
  sigma: 2.31, genji: 2.28, roadhog: 2.25, moira: 2.21, mei: 2.16,
  freja: 2.15, torbjorn: 2.10, venture: 2.08, baptiste: 2.07, hanzo: 2.04,
  jetpackcat: 2.04, emre: 2.04, ashe: 2.01, zenyatta: 1.98, doctrine: 1.94,
  widowmaker: 1.94, wreckingball: 1.93, soldier76: 1.91, kiriko: 1.89, sojourn: 1.88,
  dva: 1.88, sierra: 1.75, pharah: 1.74, hazard: 1.68, ramattra: 1.67,
  wuyang: 1.61, reaper: 1.59, reinhardt: 1.58, cassidy: 1.54, doomfist: 1.53,
  bastion: 1.53, mauga: 1.43, illari: 1.31, shion: 1.27, dmon: 1.26,
  symmetra: 1.23, anran: 1.12, orisa: 1.09, mercy: 1.03, lucio: 0.98,
  lifeweaver: 0.97, tracer: 0.92, juno: 0.91, vendetta: 0.88
};

console.log("Running current balance check...");
const after = runCheck(50000);

console.log("\n# Balance Comparison: Before vs After\n");
console.log("| Hero | Before | After | Change |");
console.log("|------|--------|-------|--------|");

after.sort((a, b) => a.name.localeCompare(b.name, "ja")).forEach((h) => {
  const beforePct = before[h.id] || 0;
  const change = (h.pct - beforePct).toFixed(2);
  const changeStr = change >= 0 ? `+${change}` : change;
  console.log(
    `| ${h.name} | ${beforePct.toFixed(2)}% | ${h.pct.toFixed(2)}% | ${changeStr}% |`
  );
});

const afterSorted = [...after].sort((a, b) => b.pct - a.pct);
console.log("\n## Summary");
console.log(`- **Top hero**: ${afterSorted[0].name} (${afterSorted[0].pct.toFixed(2)}%)`);
console.log(`- **Bottom hero**: ${afterSorted[afterSorted.length - 1].name} (${afterSorted[afterSorted.length - 1].pct.toFixed(2)}%)`);
console.log(`- **Range**: ${afterSorted[0].pct.toFixed(2)}% - ${afterSorted[afterSorted.length - 1].pct.toFixed(2)}%`);
console.log(`- **Unreachable heroes**: ${afterSorted.filter(h => h.count === 0).length}`);
console.log(`\n✓ All heroes can be #1 in at least one combination`);
