import { scoreQuizWithBottom } from "./app/lib/scorer.ts";
import {
  encodeAnswers,
  decodeAnswers,
} from "./app/lib/shareUtils.ts";

// Test answers
const testCases = [
  {
    name: "Duelist Jett Mid",
    answers: [
      { questionId: "q1", choiceId: "duelist", choiceLabel: "デュエリスト" },
      { questionId: "q2", choiceId: "jett", choiceLabel: "ジェット" },
      { questionId: "q3", choiceId: "mid", choiceLabel: "中距離" },
      { questionId: "q4", choiceId: "high", choiceLabel: "高い" },
      { questionId: "q5", choiceId: "flank", choiceLabel: "裏取り" },
      { questionId: "q6", choiceId: "kill", choiceLabel: "キル" },
      { questionId: "q7", choiceId: "mobile", choiceLabel: "機動力" },
      { questionId: "q8", choiceId: "attack", choiceLabel: "攻め" },
      { questionId: "q9", choiceId: "precise", choiceLabel: "精密" },
      { questionId: "q10", choiceId: "skill", choiceLabel: "スキル" },
    ],
  },
  {
    name: "Controller Brimstone",
    answers: [
      { questionId: "q1", choiceId: "controller", choiceLabel: "コントローラー" },
      { questionId: "q2", choiceId: "brimstone", choiceLabel: "ブリムストーン" },
      { questionId: "q3", choiceId: "mid", choiceLabel: "中距離" },
      { questionId: "q4", choiceId: "mid", choiceLabel: "中くらい" },
      { questionId: "q5", choiceId: "front", choiceLabel: "前線" },
      { questionId: "q6", choiceId: "support", choiceLabel: "サポート" },
      { questionId: "q7", choiceId: "control", choiceLabel: "エリア管理" },
      { questionId: "q8", choiceId: "attack", choiceLabel: "攻め" },
      { questionId: "q9", choiceId: "spray", choiceLabel: "制圧射撃" },
      { questionId: "q10", choiceId: "util", choiceLabel: "ユーティリティ" },
    ],
  },
];

console.log("Testing ranking consistency...\n");

for (const testCase of testCases) {
  console.log(`Test: ${testCase.name}`);
  console.log("=".repeat(50));

  // Score the original answers
  const result1 = scoreQuizWithBottom(testCase.answers);
  console.log("Original result:");
  console.log(`  1位: ${result1.top3[0].name_ja} (${result1.top3[0].score})`);
  console.log(`  2位: ${result1.top3[1].name_ja} (${result1.top3[1].score})`);
  console.log(`  3位: ${result1.top3[2].name_ja} (${result1.top3[2].score})`);

  // Encode and decode
  const encoded = encodeAnswers(testCase.answers);
  console.log(`\nEncoded: ${encoded}`);

  const decoded = decodeAnswers(encoded);
  if (!decoded) {
    console.error("❌ Failed to decode answers!");
    continue;
  }

  // Score the decoded answers
  const result2 = scoreQuizWithBottom(decoded);
  console.log("\nDecoded result:");
  console.log(`  1位: ${result2.top3[0].name_ja} (${result2.top3[0].score})`);
  console.log(`  2位: ${result2.top3[1].name_ja} (${result2.top3[1].score})`);
  console.log(`  3位: ${result2.top3[2].name_ja} (${result2.top3[2].score})`);

  // Compare rankings
  const match =
    result1.top3[0].id === result2.top3[0].id &&
    result1.top3[1].id === result2.top3[1].id &&
    result1.top3[2].id === result2.top3[2].id;

  if (match) {
    console.log("\n✅ Rankings match!");
  } else {
    console.log("\n❌ Rankings DO NOT match!");
  }

  console.log("\n");
}
