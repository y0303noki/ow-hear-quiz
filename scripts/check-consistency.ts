import { scoreQuizWithBottom } from "../app/lib/scorer";
import { encodeAnswers, decodeAnswers } from "../app/lib/shareUtils";
import { Answer } from "../app/lib/types";
import quizData from "../data/quiz-data.json";

// Generate random valid answer set
function generateRandomAnswers(): Answer[] {
  const answers: Answer[] = [];
  const questions = quizData.questions;

  // Combined Q1 (role × archetype) + remaining questions
  for (const qid of [
    "q1",
    "q12",
    "q4",
    "q5",
    "q6",
    "q11",
    "q7",
    "q9",
    "q13",
    "q10",
  ]) {
    const question = questions.find((q) => q.id === qid)!;
    if (question?.choices) {
      const choice =
        question.choices[Math.floor(Math.random() * question.choices.length)];
      answers.push({
        questionId: question.id,
        choiceId: choice.id,
        choiceLabel: choice.label,
      });
    }
  }

  return answers;
}

console.log("Running ranking consistency checks...\n");

let passed = 0;
let failed = 0;

for (let i = 0; i < 500; i++) {
  const answers = generateRandomAnswers();

  // Test 1: Encode/decode round trip
  const encoded = encodeAnswers(answers);
  const decoded = decodeAnswers(encoded);

  if (!decoded) {
    console.error(`Test ${i + 1}: FAIL - Failed to decode`);
    failed++;
    continue;
  }

  if (decoded.length !== answers.length) {
    console.error(
      `Test ${i + 1}: FAIL - Length mismatch: ${decoded.length} vs ${answers.length}`
    );
    failed++;
    continue;
  }

  let roundTripOK = true;
  for (let j = 0; j < answers.length; j++) {
    if (
      decoded[j].questionId !== answers[j].questionId ||
      decoded[j].choiceId !== answers[j].choiceId
    ) {
      console.error(
        `Test ${i + 1}: FAIL - Round trip mismatch at index ${j}`
      );
      roundTripOK = false;
      break;
    }
  }

  if (!roundTripOK) {
    failed++;
    continue;
  }

  // Test 2: Ranking consistency
  const result1 = scoreQuizWithBottom(answers);
  const result2 = scoreQuizWithBottom(decoded);

  if (
    result1.top3[0].id !== result2.top3[0].id ||
    result1.top3[1].id !== result2.top3[1].id ||
    result1.top3[2].id !== result2.top3[2].id
  ) {
    console.error(`Test ${i + 1}: FAIL - Top 3 ranking mismatch`);
    console.error(`  Original: ${result1.top3.map((h) => h.name_ja).join(", ")}`);
    console.error(`  Decoded:  ${result2.top3.map((h) => h.name_ja).join(", ")}`);
    failed++;
    continue;
  }

  if (
    result1.bottom3[0].id !== result2.bottom3[0].id ||
    result1.bottom3[1].id !== result2.bottom3[1].id ||
    result1.bottom3[2].id !== result2.bottom3[2].id
  ) {
    console.error(`Test ${i + 1}: FAIL - Bottom 3 ranking mismatch`);
    failed++;
    continue;
  }

  passed++;
}

// Legacy share URL migration smoke test
const legacyEncoded = encodeURIComponent(
  "q1-duelist,q2-jett,q12-rifle,q4-high,q5-flank,q6-kill,q11-solo,q7-mobile,q9-precise,q10-skill"
);
const legacyDecoded = decodeAnswers(legacyEncoded);
if (
  !legacyDecoded ||
  !legacyDecoded.find((a) => a.questionId === "q1" && a.choiceId === "duelist_mobility") ||
  legacyDecoded.some((a) => a.questionId === "q2") ||
  legacyDecoded.some((a) => a.questionId === "q9")
) {
  console.error("FAIL - Legacy q1+q2 migration / q9-precise drop");
  console.error(legacyDecoded);
  failed++;
} else {
  const legacyResult = scoreQuizWithBottom(legacyDecoded);
  if (!legacyResult.top3[0]?.id) {
    console.error("FAIL - Legacy URL scoring produced no top hero");
    failed++;
  } else {
    console.log(
      `✓ Legacy share URL migrates to duelist_mobility (q9-precise dropped) → ${legacyResult.top3[0].name_ja}`
    );
    passed++;
  }
}

// Legacy q9 id remaps
const q9Cases: Array<{ raw: string; expect: string | null }> = [
  { raw: "q9-aoe", expect: "aoe" },
  { raw: "q9-support", expect: null }, // heal removed in 5-choice update
  { raw: "q9-melee", expect: "cc" },
  { raw: "q9-spray", expect: null },
  { raw: "q9-heal", expect: null }, // heal removed in 5-choice update
];
for (const c of q9Cases) {
  const decoded = decodeAnswers(
    encodeURIComponent(`q1-duelist_mobility,${c.raw}`)
  );
  const q9Ans = decoded?.find((a) => a.questionId === "q9");
  const got = q9Ans?.choiceId ?? null;
  if (got !== c.expect) {
    console.error(
      `FAIL - Legacy q9 map ${c.raw}: got ${got}, expect ${c.expect}`
    );
    failed++;
  } else {
    console.log(`✓ Legacy ${c.raw} → ${c.expect ?? "(dropped)"}`);
    passed++;
  }
}

console.log(`\n${"=".repeat(50)}`);
console.log(`Results: ${passed} tests passed`);
if (failed > 0) {
  console.log(`         ${failed} tests failed`);
  process.exit(1);
} else {
  console.log("✓ All tests passed!");
  console.log("  - Encode/decode round-trips exactly");
  console.log("  - Top 3 rankings are consistent");
  console.log("  - Bottom 3 rankings are consistent");
  console.log("  - Legacy q1+q2 share URLs migrate");
  console.log("  - Legacy q9 choice ids remap or drop");
}
