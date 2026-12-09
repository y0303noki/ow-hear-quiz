import quizData from "@/data/quiz-data.json";
import { Hero } from "./types";

const data = quizData as any;
const heroes = data.heroes as Hero[];
const questionWeights = data.scoring.question_weights;

// Calculate similarity between two heroes based on their profiles
export function calculateSimilarity(hero1: Hero, hero2: Hero): number {
  let totalWeight = 0;
  let matchedWeight = 0;

  // Role portion of combined Q1 (profile.q1 = VALORANT role)
  const roleWeight = questionWeights.q1 || 0;
  totalWeight += roleWeight;
  if (hero1.profile.q1 === hero2.profile.q1) {
    matchedWeight += roleWeight;
  }

  // Other flat profile questions
  const questions = ["q4", "q5", "q6", "q7", "q9", "q10", "q11", "q12"] as const;

  for (const qid of questions) {
    const weight = questionWeights[qid] || 0;
    totalWeight += weight;

    if (hero1.profile[qid] === hero2.profile[qid]) {
      matchedWeight += weight;
    }
  }

  // Archetype portion of combined Q1 (stored as q2 weight for similarity)
  const q2Weight = questionWeights.q2 || 0;
  totalWeight += q2Weight;

  const hero1Archetypes = Object.keys(hero1.q2_levels).filter(
    (k) => hero1.q2_levels[k] > 0
  );
  const hero2Archetypes = Object.keys(hero2.q2_levels).filter(
    (k) => hero2.q2_levels[k] > 0
  );

  const commonArchetypes = hero1Archetypes.filter((a) =>
    hero2Archetypes.includes(a)
  );
  if (commonArchetypes.length > 0) {
    const maxCommonLevel = Math.max(
      ...commonArchetypes.map((a) =>
        Math.min(hero1.q2_levels[a], hero2.q2_levels[a])
      )
    );
    // Scale: level 3 = full weight, level 2 = 2/3, level 1 = 1/3
    matchedWeight += q2Weight * (maxCommonLevel / 3);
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
