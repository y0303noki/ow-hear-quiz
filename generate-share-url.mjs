// Generate a sample share URL for testing
const answers = [
  { questionId: "q1", choiceId: "duelist", choiceLabel: "デュエリスト" },
  { questionId: "q2", choiceId: "jett", choiceLabel: "ジェット" },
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
const url = `http://localhost:3001/result/${encodeURIComponent(encoded)}`;

console.log("Sample share URL:");
console.log(url);
console.log("\nEncoded answers:", encoded);
