import { readFileSync, writeFileSync } from "fs";

const path = new URL("../data/quiz-data.json", import.meta.url);
const data = JSON.parse(readFileSync(path, "utf8"));

const ASSIGN = {
  // sniper 13 — Operator/Marshal: long-range picks
  sniper: [
    "ana", "ashe", "echo", "freja", "hanzo", "widowmaker", "pharah",
    "sojourn", "sierra", "sigma", "junkrat", "doctrine", "kiriko",
  ],
  // precision 13 — Sheriff/Guardian: tap / precise single shots
  precision: [
    "cassidy", "baptiste", "zenyatta", "illari", "emre", "genji", "shion",
    "anran", "sombra", "mizuki", "wuyang", "torbjorn", "juno",
  ],
  // rifle 14 — Vandal/Phantom: sustained mid-range fire
  rifle: [
    "soldier76", "bastion", "orisa", "dva", "zarya", "mercy", "lifeweaver",
    "jetpackcat", "domina", "mauga", "dmon", "symmetra", "mei", "ramattra",
  ],
  // close 14 — Judge/Bucky/Spectre: close-range brawl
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
data.version = "draft-3 (2026-03-09, Q12 weapon)";
data.scoring.question_weights.q12 = WEIGHT;
data.scoring.rule = data.scoring.rule.replace(
  /Q1・Q3〜Q10は/,
  "Q1・Q3〜Q12は"
).replace(
  /全問の合計点/,
  "Q11はチーム立ち位置、Q12はVALORANT武器。全問の合計点"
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
  text: "メインで使う武器は？",
  weight: WEIGHT,
  choices: [
    {
      id: "rifle",
      label: "ヴァンダル／ファントム",
      scores: scoresFor("rifle"),
      reason_phrase: "ヴァンダルやファントムのような継続ヒットスキャンの撃ち合いが得意",
    },
    {
      id: "sniper",
      label: "オペレーター／マーシャル",
      scores: scoresFor("sniper"),
      reason_phrase: "オペレーターやマーシャルのような遠距離の一撃が得意",
    },
    {
      id: "precision",
      label: "シェリフ／ガーディアン",
      scores: scoresFor("precision"),
      reason_phrase: "シェリフやガーディアンのような精密な単発撃ちが得意",
    },
    {
      id: "close",
      label: "ジャッジ／バッキー／スペクター",
      scores: scoresFor("close"),
      reason_phrase: "ジャッジやバッキー、スペクターのような近距離戦が得意",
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
