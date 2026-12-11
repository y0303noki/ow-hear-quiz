import quizData from "@/data/quiz-data.json";
import { Hero } from "./types";

const data = quizData as any;
const heroes = data.heroes as Hero[];
const questionWeights = data.scoring.question_weights;

// Calculate similarity between two heroes based on their profiles
export function calculateSimilarity(hero1: Hero, hero2: Hero): number {
  let totalWeight = 0;
  let matchedWeight = 0;

  // Q1 (VALORANT role)
  const q1Weight = questionWeights.q1 || 0;
  totalWeight += q1Weight;
  if (hero1.profile.q1 === hero2.profile.q1) {
    matchedWeight += q1Weight;
  }

  // All other profile questions (including new ones q14-q22)
  const questions = ["q4", "q5", "q6", "q7", "q9", "q10", "q11", "q12", "q13", "q14", "q15", "q16", "q17", "q18", "q19", "q20", "q21", "q22"] as const;

  for (const qid of questions) {
    const weight = questionWeights[qid] || 0;
    totalWeight += weight;

    if (hero1.profile[qid] === hero2.profile[qid]) {
      matchedWeight += weight;
    }
  }

  return totalWeight > 0 ? matchedWeight / totalWeight : 0;
}

// Find the N most similar heroes to a given hero
export function findSimilarHeroes(heroId: string, n: number = 3): Hero[] {
  const targetHero = heroes.find((h) => h.id === heroId);
  if (!targetHero) return [];

  const similarities = heroes
    .filter((h) => h.id !== heroId)
    .map((h) => ({
      hero: h,
      similarity: calculateSimilarity(targetHero, h),
    }))
    .sort((a, b) => b.similarity - a.similarity);

  return similarities.slice(0, n).map((s) => s.hero);
}
