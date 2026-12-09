export interface Hero {
  id: string;
  name_ja: string;
  name_en: string;
  role: "tank" | "damage" | "support";
  role_ja: string;
  subrole: string;
  release_no: number;
  profile: {
    q1: string;
    q2: string;
    q3: string;
    q4: string;
    q5: string;
    q6: string;
    q7: string;
    q8: string;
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

export interface Question {
  id: string;
  text: string;
  weight: number;
  choices?: Array<{
    id: string;
    label: string;
    scores: { [heroId: string]: number };
    reason_phrase?: string;
  }>;
  branch_on?: string;
  level_points?: { [level: string]: number };
  archetypes?: { [key: string]: string };
  agent_archetype?: { [agent: string]: string };
  reason_archetypes?: { [key: string]: string };
  branches?: {
    [roleId: string]: {
      q1_choice: string;
      q1_label: string;
      agent_options: AgentOption[];
      chat_options: AgentOption[];
      presented_web: string;
      presented_chat: string;
    };
  };
}

export interface AgentOption {
  id: string;
  label: string;
  agents: string[];
  archetype: string;
  archetype_ja: string;
  scores: { [heroId: string]: number };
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
}

export interface QuizResult {
  top3: ScoredHero[];
  bottom3: ScoredHero[];
}
