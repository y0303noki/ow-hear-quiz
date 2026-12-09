import quizData from "@/data/quiz-data.json";
import { Hero, Question, Answer, ScoredHero, AgentOption } from "./types";

const data = quizData as any;
const heroes = data.heroes;
const questions = data.questions;
const questionMap = Object.fromEntries(questions.map((q: any) => [q.id, q]));

// Display order: Q12 3rd (after Q2), Q11 8th (after Q6). Internal IDs kept for share-code compatibility.
// q3 / q8 are intentional gaps (share URL / result-code compatibility)
const ORDER = ["q1", "q2", "q12", "q4", "q5", "q6", "q11", "q7", "q9", "q10"];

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

export interface QuizResult {
  top3: ScoredHero[];
  bottom3: ScoredHero[];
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

export function scoreQuizWithBottom(answers: Answer[], view: "web" | "chat" = "web"): QuizResult {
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
  const bottom3 = sortedHeroes.slice(-3).reverse();

  // Track used questions for opposite reasons to avoid duplicates
  const usedQuestions = new Set<string>();

  const mapHero = (h: any, idx: number, isBottom: boolean) => {
    const reasons = isBottom 
      ? generateOppositeReason(h.id, answerMap, usedQuestions)
      : generateReasons(h.id, answerMap, contributingAnswers[h.id] || []);
    return {
      rank: idx + 1,
      id: h.id,
      name_ja: h.name_ja,
      name_en: h.name_en,
      role: h.role,
      role_ja: h.role_ja,
      score: scores[h.id],
      blurb: fixBlurb(h, answerMap),
      reasons: Array.isArray(reasons) ? reasons : [reasons],
    };
  };

  return {
    top3: top3.map((h, idx) => mapHero(h, idx, false)),
    bottom3: bottom3.map((h, idx) => mapHero(h, idx, true)),
  };
}

function generateOppositeReason(heroId: string, answerMap: { [qid: string]: Answer }, usedQuestions: Set<string>): string[] {
  const hero = heroes.find((h) => h.id === heroId);
  if (!hero) return [""];

  // Hero-specific opposite hints
  const heroHints: { [heroId: string]: { [qid: string]: string } } = {
    mei: {
      q9: "一発で仕留めるより、凍らせて壁で分断するじっくり型",
      q7: "高速移動より、氷壁で場所を固めてエリア管理",
    },
    reinhardt: {
      q5: "裏取りより、先頭に立ってシールドで味方を守る",
      q9: "精密射撃より、ハンマーの豪快な近接攻撃",
    },
    mercy: {
      q6: "自分でキルより、味方を回復してダメージブーストで支える",
      q9: "攻撃の気持ちよさより、味方を蘇生させる瞬間が魅力",
    },
    widowmaker: {
      q12: "近距離武器より、オペレーターのような遠距離の一撃",
      q5: "前線より、後方からの完璧なヘッドショットが武器",
    },
    doomfist: {
      q4: "精密エイムより、パンチの一撃で距離を詰める豪快さ",
      q9: "精密射撃より、ロケット・パンチの爽快な近接コンボ",
    },
    winston: {
      q4: "精密エイムより、ジャンプで飛び込む大胆な立ち回り",
      q9: "精密射撃より、範囲電撃で複数を巻き込む戦い方",
    },
    symmetra: {
      q5: "側面攻撃より、設置物で後方から空間を支配",
      q10: "個人技より、テレポーターで味方全体の動きをサポート",
    },
    torbjorn: {
      q5: "側面攻撃より、拠点に構えて守り抜く",
      q9: "精密射撃より、タレットでエリアを固めて守り抜く",
    },
  };

  // Find the highest-weight question where the hero differs from the user
  const questionsToCheck = [
    { id: "q9", weight: 12 },
    { id: "q1", weight: 10 },
    { id: "q10", weight: 9 },
    { id: "q4", weight: 8 },
    { id: "q12", weight: 7 },
    { id: "q6", weight: 7 },
    { id: "q11", weight: 6 },
    { id: "q5", weight: 6 },
    { id: "q7", weight: 5 },
  ];

  // Try to find an unused question first
  for (const wq of questionsToCheck) {
    if (usedQuestions.has(wq.id)) continue;
    
    const ans = answerMap[wq.id];
    if (ans) {
      const heroProfile = hero.profile[wq.id as keyof typeof hero.profile];
      if (heroProfile !== ans.choiceId) {
        // Use hero-specific hint if available
        if (heroHints[heroId]?.[wq.id]) {
          usedQuestions.add(wq.id);
          return [heroHints[heroId][wq.id]];
        }
        
        // Generate generic opposite text
        const q = questionMap[wq.id];
        if (q.choices) {
          const heroChoice = q.choices.find(c => c.id === heroProfile);
          if (heroChoice?.reason_phrase) {
            usedQuestions.add(wq.id);
            return [`${heroChoice.reason_phrase}（あなたとは逆のスタイル）`];
          }
        }
      }
    }
  }

  // If all preferred questions are used, pick any difference
  for (const wq of questionsToCheck) {
    const ans = answerMap[wq.id];
    if (ans) {
      const heroProfile = hero.profile[wq.id as keyof typeof hero.profile];
      if (heroProfile !== ans.choiceId) {
        if (heroHints[heroId]?.[wq.id]) {
          return [heroHints[heroId][wq.id]];
        }
        
        const q = questionMap[wq.id];
        if (q.choices) {
          const heroChoice = q.choices.find(c => c.id === heroProfile);
          if (heroChoice?.reason_phrase) {
            return [`${heroChoice.reason_phrase}を好む`];
          }
        }
      }
    }
  }

  return ["あなたのプレイスタイルとは別の方向性を持つヒーロー"];
}

function fixBlurb(hero: Hero, answerMap: { [qid: string]: Answer }): string {
  return hero.blurb;
}

function generateReasons(heroId: string, answerMap: { [qid: string]: Answer }, contributingAnswers: Answer[]): string[] {
  const reasons: string[] = [];
  const hero = heroes.find((h) => h.id === heroId);
  if (!hero) return reasons;

  // Collect scored reasons with their weights
  const scoredReasons: Array<{ text: string; weight: number }> = [];

  const q2 = questionMap["q2"];
  const q1ans = answerMap["q1"];
  
  // Q2 reasoning (weight 12)
  if (q1ans && answerMap["q2"]) {
    const q2ans = answerMap["q2"];
    const branch = q2.branches?.[q1ans.choiceId];
    if (branch) {
      const allOptions = [...branch.agent_options, ...branch.chat_options];
      const option = allOptions.find(o => o.id === q2ans.choiceId || o.agents.includes(q2ans.choiceId));
      if (option && option.archetype) {
        const reasonArchetypes = q2.reason_archetypes || {};
        const archetypePhrase = reasonArchetypes[option.archetype];
        if (archetypePhrase) {
          scoredReasons.push({ text: archetypePhrase, weight: 12 });
        }
      }
    }
  }

  // Other questions by weight
  const questionsToCheck = [
    { id: "q9", weight: 12 },
    { id: "q1", weight: 10 },
    { id: "q10", weight: 9 },
    { id: "q4", weight: 8 },
    { id: "q12", weight: 7 },
    { id: "q6", weight: 7 },
    { id: "q11", weight: 6 },
    { id: "q5", weight: 6 },
    { id: "q7", weight: 5 },
  ];

  for (const wq of questionsToCheck) {
    const ans = answerMap[wq.id];
    if (ans) {
      const q = questionMap[wq.id];
      const heroProfile = hero.profile[wq.id as keyof typeof hero.profile];
      if (heroProfile === ans.choiceId && q.choices) {
        const choice = q.choices.find(c => c.id === ans.choiceId);
        if (choice && choice.reason_phrase) {
          scoredReasons.push({ text: choice.reason_phrase, weight: wq.weight });
        }
      }
    }
  }

  // Sort by weight and take top 4
  scoredReasons.sort((a, b) => b.weight - a.weight);
  return scoredReasons.slice(0, 4).map(r => r.text);
}
