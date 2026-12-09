import { createRequire } from "module";
import { register } from "node:module";
import { pathToFileURL } from "node:url";

// Load TypeScript via tsx if available through dynamic import path
const { scoreQuiz } = await import("./app/lib/scorer.ts");

// Sample answers for the 9-question set (q1 combined, q2/q3/q8 gaps)
const testAnswers = [
  { questionId: "q1", choiceId: "duelist_mobility", choiceLabel: "デュエリスト（高速移動）ジェット・ネオン・ウェイレイ" },
  { questionId: "q12", choiceId: "rifle", choiceLabel: "ヴァンダル／ファントム" },
  { questionId: "q4", choiceId: "high", choiceLabel: "かなりある。ヘッドショットを狙う" },
  { questionId: "q5", choiceId: "flank", choiceLabel: "側面・裏取り" },
  { questionId: "q6", choiceId: "kill", choiceLabel: "自分でキルを取る" },
  { questionId: "q11", choiceId: "solo", choiceLabel: "報告はするけど、基本は黙々と自分の仕事をする" },
  { questionId: "q7", choiceId: "mobile", choiceLabel: "ダッシュや飛行など、素早く動き回りたい" },
  { questionId: "q9", choiceId: "precise", choiceLabel: "一発の精密なショット" },
  { questionId: "q10", choiceId: "skill", choiceLabel: "個人の技術でねじ伏せる" },
];

console.log("Testing scorer with sample answers...\n");
console.log("Answers:", testAnswers.map((a) => a.choiceId).join(" "), "\n");

const results = scoreQuiz(testAnswers, "web");

console.log("Top 3 Results:\n");
results.forEach((hero, idx) => {
  console.log(`${idx + 1}位: ${hero.name_ja}（${hero.role_ja}） - ${hero.score}点`);
  console.log(`   ${hero.blurb}`);
  if (hero.reasons.length > 0) {
    console.log("   理由:");
    hero.reasons.forEach((r) => console.log(`   • ${r}`));
  }
  console.log("");
});
