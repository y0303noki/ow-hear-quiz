export interface Hero {
  id: string;
  name_ja: string;
  name_en: string;
  role: "tank" | "damage" | "support";
  role_ja: string;
  subrole: string;
  release_no: number;
  officialUrl?: string;
  profile: {
    q1: string; // VALORANT role (duelist / initiator / controller / sentinel)
    q2: string; // primary archetype
    q4: string;
    q5: string;
    q6: string;
    q7: string;
    q9: string;
    q10: string;
    q11: string;
    q12: string;
    q2_old?: string;
  };
  blurb: string;
  q2_levels: {
    [key: string]: number;
  };
}

export interface QuestionChoice {
  id: string;
  label: string;
  scores: { [heroId: string]: number };
  reason_phrase?: string;
  role?: string;
  role_ja?: string;
  archetype?: string;
  archetype_ja?: string;
  agents?: string[];
}

export interface Question {
  id: string;
  text: string;
  weight: number;
  choices?: QuestionChoice[];
  level_points?: { [level: string]: number };
  archetypes?: { [key: string]: string };
  archetypes_long?: { [key: string]: string };
  agent_archetype?: { [agent: string]: string };
  agent_role?: { [agent: string]: string };
  reason_archetypes?: { [key: string]: string };
  role_order?: string[];
  role_ja?: { [key: string]: string };
  scoring_note?: string;
}

export interface QuizData {
  title: string;
  version: string;
  heroes: Hero[];
  questions: Question[];
  scoring: any;
  excluded_heroes: any[];
}

export interface Answer {
  questionId: string;
  choiceId: string;
  choiceLabel: string;
}

export interface ScoredHero {
  rank: number;
  id: string;
  name_ja: string;
  name_en: string;
  role: string;
  role_ja: string;
  score: number;
  blurb: string;
  reasons: string[];
  officialUrl?: string;
}

export interface QuizResult {
  top3: ScoredHero[];
  bottom3: ScoredHero[];
}
