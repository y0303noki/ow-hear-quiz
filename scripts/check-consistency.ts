import { scoreQuizWithBottom } from "../app/lib/scorer";
import { encodeAnswers, decodeAnswers } from "../app/lib/shareUtils";
import { Answer } from "../app/lib/types";
import quizData from "../data/quiz-data.json";

// Generate random valid answer set
function generateRandomAnswers(): Answer[] {
  const answers: Answer[] = [];
  const questions = quizData.questions;

  // Q1: Role selection
  const q1 = questions.find((q) => q.id === "q1")!;
  const q1Choice = q1.choices![Math.floor(Math.random() * q1.choices!.length)];
  answers.push({
    questionId: "q1",
    choiceId: q1Choice.id,
    choiceLabel: q1Choice.label,
  });

  // Q2: Based on Q1 choice
  const q2 = questions.find((q) => q.id === "q2")!;
  const branch = q2.branches![q1Choice.id];
  if (branch) {
    const allOptions = [...branch.agent_options, ...branch.chat_options];
    const q2Choice = allOptions[Math.floor(Math.random() * allOptions.length)];
    answers.push({
      questionId: "q2",
      choiceId: q2Choice.id,
      choiceLabel: q2Choice.label,
    });
  }

  // Remaining non-branched questions (q3/q8 removed; IDs kept as gaps)
  for (const qid of ["q12", "q4", "q5", "q6", "q11", "q7", "q9", "q10"]) {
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

console.log(`\n${"=".repeat(50)}`);
console.log(`Results: ${passed}/500 tests passed`);
if (failed > 0) {
  console.log(`         ${failed}/500 tests failed`);
  process.exit(1);
} else {
  console.log("✓ All tests passed!");
  console.log("  - Encode/decode round-trips exactly");
  console.log("  - Top 3 rankings are consistent");
  console.log("  - Bottom 3 rankings are consistent");
}
