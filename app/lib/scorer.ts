import quizData from "@/data/quiz-data.json";
import { Hero, Answer, ScoredHero } from "./types";
import { normalizeAnswers } from "./shareUtils";

const data = quizData as any;
const heroes = data.heroes;
const questions = data.questions;
const questionMap = Object.fromEntries(questions.map((q: any) => [q.id, q]));

// Display order: q1 always first, then 9 random from pool of 17 questions.
// All 18 question IDs (q1 + 17 pool) are included in ORDER for deterministic tie-breaking.
// q2 / q3 / q8 are intentional gaps (share URL / result-code compatibility)
export const ORDER = ["q1", "q12", "q4", "q5", "q6", "q11", "q7", "q9", "q13", "q10", "q14", "q15", "q16", "q17", "q18", "q19", "q20", "q21", "q22"];
export const POOL_QUESTIONS = ["q12", "q4", "q5", "q6", "q11", "q7", "q9", "q13", "q10", "q14", "q15", "q16", "q17", "q18", "q19", "q20", "q21", "q22"];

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

function scoreAllHeroes(answers: Answer[]): {
  scores: { [heroId: string]: number };
  seed: bigint;
  answerMap: { [qid: string]: Answer };
  contributingAnswers: { [heroId: string]: Answer[] };
} {
  const normalized = normalizeAnswers(answers);
  const answerMap: { [qid: string]: Answer } = {};
  normalized.forEach((a) => {
    answerMap[a.questionId] = a;
  });

  const scores: { [heroId: string]: number } = {};
  heroes.forEach((h: Hero) => {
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

    if (q?.choices) {
      const choice = q.choices.find((c: any) => c.id === ans.choiceId);
      if (choice) {
        choiceScores = choice.scores;
        choiceIndex = q.choices.indexOf(choice);
      }
    }

    for (const [heroId, s] of Object.entries(choiceScores)) {
      scores[heroId] += s as number;
      if (!contributingAnswers[heroId]) {
        contributingAnswers[heroId] = [];
      }
      contributingAnswers[heroId].push(ans);
    }

    seed = (seed * BigInt(31) + BigInt(choiceIndex + 1)) & M64;
  }

  return { scores, seed, answerMap, contributingAnswers };
}

function sortHeroes(
  scores: { [heroId: string]: number },
  seed: bigint
): Hero[] {
  const heroIndices: { [heroId: string]: number } = {};
  heroes.forEach((h: Hero, i: number) => {
    heroIndices[h.id] = i;
  });

  return [...heroes].sort((a: Hero, b: Hero) => {
    if (scores[a.id] !== scores[b.id]) {
      return scores[b.id] - scores[a.id];
    }
    const tbA = splitmix(
      (seed +
        splitmix((BigInt(heroIndices[a.id] * 7919 + 12345)) & M64)) &
        M64
    );
    const tbB = splitmix(
      (seed +
        splitmix((BigInt(heroIndices[b.id] * 7919 + 12345)) & M64)) &
        M64
    );
    return Number(tbB >> BigInt(11)) - Number(tbA >> BigInt(11));
  });
}

export function scoreQuiz(
  answers: Answer[],
  _view: "web" | "chat" = "web"
): ScoredHero[] {
  const { scores, seed, answerMap, contributingAnswers } =
    scoreAllHeroes(answers);
  const sortedHeroes = sortHeroes(scores, seed);
  const top3 = sortedHeroes.slice(0, 3);

  return top3.map((h, idx) => {
    const reasons = generateReasons(
      h.id,
      answerMap,
      contributingAnswers[h.id] || []
    );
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
      officialUrl: h.officialUrl,
    };
  });
}

export function scoreQuizWithBottom(
  answers: Answer[],
  _view: "web" | "chat" = "web"
): QuizResult {
  const { scores, seed, answerMap, contributingAnswers } =
    scoreAllHeroes(answers);
  const sortedHeroes = sortHeroes(scores, seed);

  const top3 = sortedHeroes.slice(0, 3);
  const bottom3 = sortedHeroes.slice(-3).reverse();

  const usedQuestions = new Set<string>();

  const mapHero = (h: Hero, idx: number, isBottom: boolean) => {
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
      officialUrl: h.officialUrl,
    };
  };

  return {
    top3: top3.map((h, idx) => mapHero(h, idx, false)),
    bottom3: bottom3.map((h, idx) => mapHero(h, idx, true)),
  };
}

function generateOppositeReason(
  heroId: string,
  answerMap: { [qid: string]: Answer },
  usedQuestions: Set<string>
): string[] {
  const hero = heroes.find((h: Hero) => h.id === heroId);
  if (!hero) return [""];

  const heroHints: { [heroId: string]: { [qid: string]: string } } = {
    mei: {
      q9: "索敵や機動より、氷壁で場所を分断して守るタイプ",
      q7: "高速移動より、氷壁で場所を固めてエリア管理",
      q10: "個人技より、壁と凍結の読み合いで仕留める頭脳戦寄り",
    },
    reinhardt: {
      q5: "裏取りより、先頭に立ってシールドで味方を守る",
      q9: "索敵や機動より、バリアで場所を守る立ち回り",
    },
    mercy: {
      q6: "自分でキルより、回復や蘇生で立て直すのが好み",
      q9: "ダメージアビリティより、回復や蘇生のアビリティが好み",
    },
    widowmaker: {
      q12: "近距離で詰めるより、遠距離からの一撃",
      q5: "前線より、後方からの完璧なヘッドショットが武器",
      q9: "範囲や足止めより、索敵・情報のアビリティが好み",
    },
    doomfist: {
      q4: "精密エイムより、パンチの一撃で距離を詰める豪快さ",
      q9: "回復や設置より、足止め・制圧のアビリティが好み",
    },
    winston: {
      q4: "精密エイムより、ジャンプで飛び込む大胆な立ち回り",
      q9: "索敵より、バリアで場所を作るアビリティが好み",
    },
    symmetra: {
      q5: "側面攻撃より、設置物で後方から空間を支配",
      q9: "機動より、タレットや壁で場所を守るアビリティが好み",
      q10: "個人技より、設置と読み合いの頭脳戦寄り",
    },
    torbjorn: {
      q5: "側面攻撃より、拠点に構えて守り抜く",
      q9: "機動や索敵より、タレットで場所を守るアビリティが好み",
      q10: "個人技より、設置位置の読み合いで勝つ頭脳戦寄り",
    },
  };

  const questionsToCheck = [
    { id: "q9", weight: 12 },
    { id: "q1", weight: 22 },
    { id: "q10", weight: 9 },
    { id: "q4", weight: 8 },
    { id: "q12", weight: 7 },
    { id: "q6", weight: 7 },
    { id: "q11", weight: 6 },
    { id: "q5", weight: 6 },
    { id: "q7", weight: 5 },
  ];

  const profileMismatch = (qid: string, ans: Answer): boolean => {
    if (qid === "q1") {
      const q = questionMap["q1"];
      const choice = q?.choices?.find((c: any) => c.id === ans.choiceId);
      if (!choice) return true;
      return (
        choice.role !== hero.profile.q1 ||
        choice.archetype !== hero.profile.q2
      );
    }
    return hero.profile[qid as keyof typeof hero.profile] !== ans.choiceId;
  };

  for (const wq of questionsToCheck) {
    if (usedQuestions.has(wq.id)) continue;

    const ans = answerMap[wq.id];
    if (ans && profileMismatch(wq.id, ans)) {
      if (heroHints[heroId]?.[wq.id]) {
        usedQuestions.add(wq.id);
        return [heroHints[heroId][wq.id]];
      }

      const q = questionMap[wq.id];
      if (wq.id === "q1" && q?.choices) {
        const heroChoice = q.choices.find(
          (c: any) =>
            c.role === hero.profile.q1 && c.archetype === hero.profile.q2
        );
        if (heroChoice?.reason_phrase) {
          usedQuestions.add(wq.id);
          return [`${heroChoice.reason_phrase}（あなたとは違う組み合わせ）`];
        }
      } else if (q?.choices) {
        const heroChoice = q.choices.find(
          (c: any) => c.id === hero.profile[wq.id as keyof typeof hero.profile]
        );
        if (heroChoice?.reason_phrase) {
          usedQuestions.add(wq.id);
          return [`${heroChoice.reason_phrase}（あなたとは逆のスタイル）`];
        }
      }
    }
  }

  for (const wq of questionsToCheck) {
    const ans = answerMap[wq.id];
    if (ans && profileMismatch(wq.id, ans)) {
      if (heroHints[heroId]?.[wq.id]) {
        return [heroHints[heroId][wq.id]];
      }

      const q = questionMap[wq.id];
      if (wq.id === "q1" && q?.choices) {
        const heroChoice = q.choices.find(
          (c: any) =>
            c.role === hero.profile.q1 && c.archetype === hero.profile.q2
        );
        if (heroChoice?.reason_phrase) {
          return [`${heroChoice.reason_phrase}寄りの立ち回り`];
        }
      } else if (q?.choices) {
        const heroChoice = q.choices.find(
          (c: any) => c.id === hero.profile[wq.id as keyof typeof hero.profile]
        );
        if (heroChoice?.reason_phrase) {
          return [`${heroChoice.reason_phrase}を好む`];
        }
      }
    }
  }

  return ["あなたのプレイスタイルとは別の方向性を持つヒーロー"];
}

function fixBlurb(hero: Hero, _answerMap: { [qid: string]: Answer }): string {
  return hero.blurb;
}

function generateReasons(
  heroId: string,
  answerMap: { [qid: string]: Answer },
  _contributingAnswers: Answer[]
): string[] {
  const reasons: string[] = [];
  const hero = heroes.find((h: Hero) => h.id === heroId);
  if (!hero) return reasons;

  const scoredReasons: Array<{ text: string; weight: number }> = [];

  // Combined Q1: role × archetype
  const q1ans = answerMap["q1"];
  if (q1ans) {
    const q1 = questionMap["q1"];
    const choice = q1?.choices?.find((c: any) => c.id === q1ans.choiceId);
    if (choice) {
      const roleMatch = choice.role === hero.profile.q1;
      const archLevel = hero.q2_levels?.[choice.archetype] || 0;
      if (roleMatch && choice.reason_phrase) {
        scoredReasons.push({ text: choice.reason_phrase, weight: 22 });
      } else if (archLevel >= 2 && q1.reason_archetypes?.[choice.archetype]) {
        scoredReasons.push({
          text: q1.reason_archetypes[choice.archetype],
          weight: 12,
        });
      } else if (roleMatch) {
        const roleJa = choice.role_ja || choice.role;
        scoredReasons.push({
          text: `VALORANTでは${roleJa}寄りをよく使う`,
          weight: 10,
        });
      }
    }
  }

  const questionsToCheck = [
    { id: "q9", weight: 12 },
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
      if (heroProfile === ans.choiceId && q?.choices) {
        const choice = q.choices.find((c: any) => c.id === ans.choiceId);
        if (choice?.reason_phrase) {
          scoredReasons.push({ text: choice.reason_phrase, weight: wq.weight });
        }
      }
    }
  }

  scoredReasons.sort((a, b) => b.weight - a.weight);
  return scoredReasons.slice(0, 4).map((r) => r.text);
}
