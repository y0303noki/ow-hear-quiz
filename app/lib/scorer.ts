import quizData from "@/data/quiz-data.json";
import { Hero, Question, Answer, ScoredHero, AgentOption } from "./types";

const data = quizData as any;
const heroes = data.heroes;
const questions = data.questions;
const questionMap = Object.fromEntries(questions.map((q: any) => [q.id, q]));

const ORDER = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10"];

function getQ2List(role: string, view: "web" | "chat"): AgentOption[] {
  const q2 = questionMap["q2"];
  if (!q2.branches) return [];
  const branch = q2.branches[role];
  if (!branch) return [];
  const key = view === "chat" ? branch.presented_chat : branch.presented_web;
  return key === "agent_options" ? branch.agent_options : branch.chat_options;
}

function resolveQ2(
  role: string,
  ans: string,
  view: "web" | "chat"
): { index: number; option: AgentOption | null } {
  const q2 = questionMap["q2"];
  if (!q2.branches) return { index: -1, option: null };
  const branch = q2.branches[role];
  if (!branch) return { index: -1, option: null };

  const shown = getQ2List(role, view);
  const allOptions = [...branch.agent_options, ...branch.chat_options];

  // Find archetype of answer
  let agent: string | null = null;
  for (const o of branch.agent_options) {
    if (o.id === ans) {
      agent = ans;
      break;
    }
  }
  if (!agent) {
    for (const o of branch.chat_options) {
      if (o.id === ans) {
        agent = o.agents[0];
        break;
      }
    }
  }
  if (!agent) return { index: -1, option: null };

  // Find exact option shown
  for (let i = 0; i < shown.length; i++) {
    if (shown[i].id === ans) {
      return { index: i, option: shown[i] };
    }
  }

  // Agent given but shown list is grouped -> its group
  for (let i = 0; i < shown.length; i++) {
    if (shown[i].agents.includes(agent)) {
      return { index: i, option: shown[i] };
    }
  }

  return { index: -1, option: null };
}

const M64 = BigInt(2) ** BigInt(64) - BigInt(1);

function splitmix(x: bigint): bigint {
  x = (x + BigInt("0x9E3779B97F4A7C15")) & M64;
  let z = x;
  z = ((z ^ (z >> BigInt(30))) * BigInt("0xBF58476D1CE4E5B9")) & M64;
  z = ((z ^ (z >> BigInt(27))) * BigInt("0x94D049BB133111EB")) & M64;
  return z ^ (z >> BigInt(31));
}

export function scoreQuiz(answers: Answer[], view: "web" | "chat" = "web"): ScoredHero[] {
  const answerMap: { [qid: string]: Answer } = {};
  answers.forEach((a) => {
    answerMap[a.questionId] = a;
  });

  const scores: { [heroId: string]: number } = {};
  heroes.forEach((h) => {
    scores[h.id] = 0;
  });

  let seed = BigInt(0);
  const contributingAnswers: { [heroId: string]: Answer[] } = {};

  for (const qid of ORDER) {
    const ans = answerMap[qid];
    if (!ans) continue;

    const q = questionMap[qid];
    let choiceScores: { [heroId: string]: number } = {};
    let choiceIndex = 0;

    if (qid === "q2") {
      const q1ans = answerMap["q1"];
      if (!q1ans) continue;
      const { index, option } = resolveQ2(q1ans.choiceId, ans.choiceId, view);
      if (option) {
        choiceScores = option.scores;
        choiceIndex = index;
      }
    } else {
      if (q.choices) {
        const choice = q.choices.find((c) => c.id === ans.choiceId);
        if (choice) {
          choiceScores = choice.scores;
          choiceIndex = q.choices.indexOf(choice);
        }
      }
    }

    for (const [heroId, s] of Object.entries(choiceScores)) {
      scores[heroId] += s;
      if (!contributingAnswers[heroId]) {
        contributingAnswers[heroId] = [];
      }
      contributingAnswers[heroId].push(ans);
    }

    seed = (seed * BigInt(31) + BigInt(choiceIndex + 1)) & M64;
  }

  const heroIndices: { [heroId: string]: number } = {};
  heroes.forEach((h, i) => {
    heroIndices[h.id] = i;
  });

  const sortedHeroes = [...heroes].sort((a, b) => {
    if (scores[a.id] !== scores[b.id]) {
      return scores[b.id] - scores[a.id];
    }
    const tbA = splitmix((seed + splitmix((BigInt(heroIndices[a.id] * 7919 + 12345)) & M64)) & M64);
    const tbB = splitmix((seed + splitmix((BigInt(heroIndices[b.id] * 7919 + 12345)) & M64)) & M64);
    return Number(tbB >> BigInt(11)) - Number(tbA >> BigInt(11));
  });

  const top3 = sortedHeroes.slice(0, 3);
  const heroMap = Object.fromEntries(heroes.map((h) => [h.id, h]));

  return top3.map((h, idx) => {
    const reasons = generateReasons(h.id, answerMap, contributingAnswers[h.id] || []);
    return {
      rank: idx + 1,
      id: h.id,
      name_ja: h.name_ja,
      name_en: h.name_en,
      role: h.role,
      role_ja: h.role_ja,
      score: scores[h.id],
      blurb: fixBlurb(h, answerMap),
      reasons,
    };
  });
}

function generateReasons(heroId: string, answerMap: { [qid: string]: Answer }, contributingAnswers: Answer[]): string[] {
  const reasons: string[] = [];
  const hero = heroes.find((h) => h.id === heroId);
  if (!hero) return reasons;

  const q2 = questionMap["q2"];
  const q1ans = answerMap["q1"];
  
  // Q2 reasoning
  if (q1ans && answerMap["q2"]) {
    const q2ans = answerMap["q2"];
    const branch = q2.branches?.[q1ans.choiceId];
    if (branch) {
      const allOptions = [...branch.agent_options, ...branch.chat_options];
      const option = allOptions.find(o => o.id === q2ans.choiceId || o.agents.includes(q2ans.choiceId));
      if (option && option.archetype_ja) {
        reasons.push(`Q2で「${q2ans.choiceLabel}」を選択 → ${option.archetype_ja}タイプ`);
      }
    }
  }

  // Other high-weight questions
  const weightedQs = [
    { id: "q1", weight: 10, text: "VALORANTのロール" },
    { id: "q9", weight: 12, text: "気持ちいい攻撃" },
    { id: "q10", weight: 9, text: "好きな勝ち方" },
    { id: "q4", weight: 8, text: "エイムの自信" },
    { id: "q6", weight: 7, text: "チームでの役割" },
  ];

  for (const wq of weightedQs) {
    const ans = answerMap[wq.id];
    if (ans && wq.id !== "q2") {
      const q = questionMap[wq.id];
      const heroProfile = hero.profile[wq.id as keyof typeof hero.profile];
      if (heroProfile === ans.choiceId) {
        reasons.push(`${q.text}: 「${ans.choiceLabel}」`);
      }
    }
  }

  return reasons.slice(0, 4);
}

function fixBlurb(hero: Hero, answerMap: { [qid: string]: Answer }): string {
  // Keep original blurbs as they are mostly kit-focused
  // User's answer-based reasons are shown separately
  return hero.blurb;
}
