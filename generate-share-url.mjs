// Generate a sample share URL for testing
const answers = [
  {
    questionId: "q1",
    choiceId: "duelist_mobility",
    choiceLabel: "デュエリスト（高速移動）ジェット・ネオン・ウェイレイ",
  },
  { questionId: "q12", choiceId: "rifle", choiceLabel: "ヴァンダル／ファントム" },
  { questionId: "q4", choiceId: "high", choiceLabel: "高い" },
  { questionId: "q5", choiceId: "flank", choiceLabel: "裏取り" },
  { questionId: "q6", choiceId: "kill", choiceLabel: "キル" },
  { questionId: "q11", choiceId: "solo", choiceLabel: "ソロ" },
  { questionId: "q7", choiceId: "mobile", choiceLabel: "機動力" },
  { questionId: "q9", choiceId: "precise", choiceLabel: "精密" },
  { questionId: "q10", choiceId: "skill", choiceLabel: "スキル" },
];

const encoded = answers.map((a) => `${a.questionId}-${a.choiceId}`).join(",");
const url = `http://localhost:3000/result/${encodeURIComponent(encoded)}`;

console.log("Sample share URL:");
console.log(url);
console.log("\nEncoded answers:", encoded);

// Legacy format (still decodable via normalizeAnswers)
const legacy = "q1-duelist,q2-jett,q12-rifle,q4-high,q5-flank,q6-kill,q11-solo,q7-mobile,q9-precise,q10-skill";
console.log("\nLegacy share URL:");
console.log(`http://localhost:3000/result/${encodeURIComponent(legacy)}`);
