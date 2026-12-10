import { readFileSync, writeFileSync } from "fs";

const path = new URL("../data/quiz-data.json", import.meta.url);
const data = JSON.parse(readFileSync(path, "utf8"));

const ASSIGN = {
  // sniper — long-range one-shot preference
  sniper: [
    "ana", "ashe", "echo", "freja", "hanzo", "widowmaker", "pharah",
    "sojourn", "sierra", "sigma", "junkrat", "doctrine", "kiriko",
  ],
  // precision — one-tap HS preference
  precision: [
    "cassidy", "baptiste", "zenyatta", "illari", "emre", "genji", "shion",
    "anran", "sombra", "mizuki", "wuyang", "torbjorn", "juno",
  ],
  // rifle — spray-and-push preference
  rifle: [
    "soldier76", "bastion", "orisa", "dva", "zarya", "mercy", "lifeweaver",
    "jetpackcat", "domina", "mauga", "dmon", "symmetra", "mei", "ramattra",
  ],
  // close — close-range push preference
  close: [
    "brigitte", "doomfist", "hazard", "junkerqueen", "lucio", "moira",
    "reaper", "reinhardt", "roadhog", "tracer", "vendetta", "venture",
    "winston", "wreckingball",
  ],
};

const WEIGHT = 5;
const byHero = {};
for (const [choice, ids] of Object.entries(ASSIGN)) {
  for (const id of ids) {
    if (byHero[id]) throw new Error(`Duplicate assignment: ${id}`);
    byHero[id] = choice;
  }
}

const missing = data.heroes.filter((h) => !byHero[h.id]).map((h) => h.id);
const extra = Object.keys(byHero).filter((id) => !data.heroes.some((h) => h.id === id));
if (missing.length || extra.length) {
  console.error({ missing, extra });
  process.exit(1);
}

for (const [choice, ids] of Object.entries(ASSIGN)) {
  const pct = ((ids.length / data.heroes.length) * 100).toFixed(1);
  console.log(`${choice}: ${ids.length} (${pct}%)`);
  if (ids.length / data.heroes.length > 0.35) {
    console.error(`Choice ${choice} exceeds 35%`);
    process.exit(1);
  }
}

// Update version / scoring meta
data.version = "draft-3 (2026-03-09, Q12 gunfight preference)";
data.scoring.question_weights.q12 = WEIGHT;
data.scoring.rule = data.scoring.rule.replace(
  /Q1・Q3〜Q10は/,
  "Q1・Q3〜Q12は"
).replace(
  /全問の合計点/,
  "Q11はチーム立ち位置、Q12は撃ち合いの好み。全問の合計点"
);
if (data.scoring.tie_break_hash?.seed) {
  data.scoring.tie_break_hash.seed = data.scoring.tie_break_hash.seed.replace(
    /q1\.\.q11/,
    "q1..q12 (display order)"
  );
}

// Patch hero profiles
for (const hero of data.heroes) {
  hero.profile.q12 = byHero[hero.id];
}

// Build scores maps
function scoresFor(choice) {
  const scores = {};
  for (const id of ASSIGN[choice]) scores[id] = WEIGHT;
  return scores;
}

const q12 = {
  id: "q12",
  text: "撃ち合いで一番気持ちいい瞬間は？",
  weight: WEIGHT,
  choices: [
    {
      id: "rifle",
      label: "スプレーで押し切る",
      scores: scoresFor("rifle"),
      reason_phrase: "スプレーで押し切る撃ち合いが好み",
    },
    {
      id: "sniper",
      label: "遠距離から一撃",
      scores: scoresFor("sniper"),
      reason_phrase: "遠距離からの一撃が好み",
    },
    {
      id: "precision",
      label: "ワンタップでHS",
      scores: scoresFor("precision"),
      reason_phrase: "ワンタップでHSを決める撃ち合いが好み",
    },
    {
      id: "close",
      label: "近距離で詰めて倒す",
      scores: scoresFor("close"),
      reason_phrase: "近距離で詰めて倒す撃ち合いが好み",
    },
  ],
};

// Insert q12 after q11 in questions array (data order doesn't dictate display)
const existingIdx = data.questions.findIndex((q) => q.id === "q12");
if (existingIdx >= 0) data.questions[existingIdx] = q12;
else data.questions.push(q12);

writeFileSync(path, JSON.stringify(data, null, 1) + "\n");
console.log("✓ Wrote quiz-data.json with q12");
console.log("\nAssignments:");
for (const [choice, ids] of Object.entries(ASSIGN)) {
  const names = ids.map((id) => data.heroes.find((h) => h.id === id).name_en);
  console.log(`\n${choice} (${ids.length}): ${names.join(", ")}`);
}
