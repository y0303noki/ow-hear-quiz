import quizData from "@/data/quiz-data.json";
import { Answer } from "./types";

const data = quizData as any;
const q1 = data.questions.find((q: any) => q.id === "q1");
const validRoleIds = new Set(
  (q1?.choices || []).map((c: any) => c.id as string)
);

const OLD_ROLES = new Set([
  "duelist",
  "initiator",
  "controller",
  "sentinel",
  "flex",
]);

const OLD_ARCHETYPES = [
  "mobility",
  "skirmish",
  "explosive",
  "disrupt",
  "recon_sniper",
  "area_support",
];

/**
 * Extract role from legacy combined ID (e.g. "duelist_mobility" → "duelist")
 * or return the ID as-is if it's already a simple role.
 */
function extractRoleFromCombinedId(choiceId: string): string | null {
  // If it's already a valid simple role, return it
  if (validRoleIds.has(choiceId)) return choiceId;
  
  // Check if it's a combined ID like "duelist_mobility"
  const parts = choiceId.split("_");
  if (parts.length >= 2) {
    const maybeRole = parts[0];
    const maybeArch = parts.slice(1).join("_");
    if (OLD_ROLES.has(maybeRole) && OLD_ARCHETYPES.includes(maybeArch)) {
      // It's a legacy combined ID, return just the role part
      if (maybeRole === "flex") {
        // flex_* → map to a default role (duelist as fallback)
        return "duelist";
      }
      return maybeRole;
    }
  }
  
  // Unknown format
  return null;
}

/**
 * Resolve role from legacy q1+q2 format.
 * q1 = old role (duelist/initiator/controller/sentinel/flex)
 * q2 = agent name or group id
 */
function resolveRoleFromLegacyQ1Q2(
  roleChoice: string,
  agentOrGroupId: string
): string | null {
  // If q1 is a non-flex role, use it
  if (roleChoice && roleChoice !== "flex" && OLD_ROLES.has(roleChoice)) {
    return roleChoice;
  }
  
  // For flex, try to extract from q2
  // q2 could be an agent name or a group ID like "duelist_mobility"
  const extracted = extractRoleFromCombinedId(agentOrGroupId);
  if (extracted) return extracted;
  
  // Default fallback for flex
  if (roleChoice === "flex") return "duelist";
  
  return null;
}

/** Old q6 ids → current q6 ids (assist redesign). */
const Q6_LEGACY_MAP: Record<string, string> = {
  kill: "low",
  assist: "high",
  protect: "normal"
};

const q6 = data.questions.find((q: any) => q.id === "q6");
const validQ6Ids = new Set((q6?.choices || []).map((c: any) => c.id as string));

/** Old q9 ids → current q9 ids (null = drop gracefully). */
const Q9_LEGACY_MAP: Record<string, string | null> = {
  // Legacy combat-feel ids (pre-1.3.0)
  aoe: "aoe",
  support: null, // heal was removed in ability update
  melee: "cc",
  precise: null,
  spray: null,
  // Legacy ability-feel ids (1.3.0, pre-5-choice update)
  heal: null, // removed in 5-choice ability update
};

const q9 = data.questions.find((q: any) => q.id === "q9");
const validQ9Ids = new Set((q9?.choices || []).map((c: any) => c.id as string));

/** Old q10 ids → drop gracefully (q10 redesigned to visual aesthetics). */
const Q10_LEGACY_IDS = new Set(["skill", "team", "deny", "survive"]);

const q10 = data.questions.find((q: any) => q.id === "q10");
const validQ10Ids = new Set((q10?.choices || []).map((c: any) => c.id as string));

/**
 * Normalize answers for scoring.
 * - New format: q1=<role> (simple 4-choice)
 * - Legacy combined IDs: q1=<role>_<archetype> → q1=<role>
 * - Legacy q1+q2: q1=<role>, q2=<agent|group> → q1=<role>
 * - Legacy q9 combat-feel ids → ability-feel ids (or dropped)
 * Drops q2 after migration. q2/q3/q8 remain intentional ID gaps.
 */
export function normalizeAnswers(answers: Answer[]): Answer[] {
  const q1Ans = answers.find((a) => a.questionId === "q1");
  const q2Ans = answers.find((a) => a.questionId === "q2");

  let migrated = answers;

  // Handle legacy q1+q2 format (old share URLs with separate q1 and q2)
  if (q1Ans && OLD_ROLES.has(q1Ans.choiceId) && q2Ans) {
    const role = resolveRoleFromLegacyQ1Q2(q1Ans.choiceId, q2Ans.choiceId);
    if (role && validRoleIds.has(role)) {
      migrated = answers.map((a) =>
        a.questionId === "q1"
          ? {
              ...a,
              choiceId: role,
              choiceLabel: a.choiceLabel || role,
            }
          : a
      );
    }
  } 
  // Handle legacy combined IDs (q1=duelist_mobility etc)
  else if (q1Ans && !validRoleIds.has(q1Ans.choiceId)) {
    const role = extractRoleFromCombinedId(q1Ans.choiceId);
    if (role && validRoleIds.has(role)) {
      migrated = answers.map((a) =>
        a.questionId === "q1"
          ? {
              ...a,
              choiceId: role,
              choiceLabel: a.choiceLabel || role,
            }
          : a
      );
    }
  }

  // Drop legacy q2 (archetype is no longer used)
  migrated = migrated.filter((a) => a.questionId !== "q2");

  // Migrate legacy q6 choice ids (kill/assist/protect → low/high/normal)
  migrated = migrated.map((a) => {
    if (a.questionId !== "q6") return a;
    if (validQ6Ids.has(a.choiceId)) return a;
    if (Object.prototype.hasOwnProperty.call(Q6_LEGACY_MAP, a.choiceId)) {
      const mapped = Q6_LEGACY_MAP[a.choiceId];
      return {
        ...a,
        choiceId: mapped,
        choiceLabel: a.choiceLabel || mapped,
      };
    }
    return a;
  });

  // Migrate or drop legacy q9 choice ids from old share URLs
  migrated = migrated.flatMap((a) => {
    if (a.questionId !== "q9") return [a];
    if (validQ9Ids.has(a.choiceId)) return [a];
    if (Object.prototype.hasOwnProperty.call(Q9_LEGACY_MAP, a.choiceId)) {
      const mapped = Q9_LEGACY_MAP[a.choiceId];
      if (!mapped) return [];
      return [
        {
          ...a,
          choiceId: mapped,
          choiceLabel: a.choiceLabel || mapped,
        },
      ];
    }
    // Unknown q9 id — drop gracefully
    return [];
  });

  // Drop legacy q10 choice ids (q10 was redesigned to visual aesthetics)
  migrated = migrated.filter((a) => {
    if (a.questionId !== "q10") return true;
    if (validQ10Ids.has(a.choiceId)) return true;
    // Legacy q10 ids (skill/team/deny/survive) — drop gracefully
    return !Q10_LEGACY_IDS.has(a.choiceId);
  });

  return migrated;
}

// Encode answers to a compact URL-safe string
export function encodeAnswers(answers: Answer[]): string {
  // Format: questionId-choiceId pairs joined by comma
  // Example: q1-duelist_mobility,q12-rifle
  const normalized = normalizeAnswers(answers);
  const encoded = normalized
    .map((a) => `${a.questionId}-${a.choiceId}`)
    .join(",");
  return encodeURIComponent(encoded);
}

// Decode answers from URL parameter
export function decodeAnswers(encoded: string): Answer[] | null {
  try {
    const decoded = decodeURIComponent(encoded);
    const pairs = decoded.split(",");
    const answers: Answer[] = [];

    for (const pair of pairs) {
      const dash = pair.indexOf("-");
      if (dash <= 0) return null;
      const questionId = pair.slice(0, dash);
      const choiceId = pair.slice(dash + 1);
      if (!questionId || !choiceId) return null;
      answers.push({ questionId, choiceId, choiceLabel: "" });
    }

    return normalizeAnswers(answers);
  } catch {
    return null;
  }
}

// Generate share URL
export function generateShareUrl(answers: Answer[]): string {
  const encoded = encodeAnswers(answers);
  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://ow-hear-quiz.vercel.app";
  return `${baseUrl}/result/${encoded}`;
}

// Generate X (Twitter) share text
export function generateXShareText(heroName: string, roleJa: string): string {
  return `私にぴったりのOWヒーローは【${heroName}（${roleJa}）】だった！`;
}

// Generate X share URL
export function generateXShareUrl(
  heroName: string,
  roleJa: string,
  shareUrl: string
): string {
  const text = generateXShareText(heroName, roleJa);
  const hashtags = "OWヒーロー診断,Overwatch2,VALORANT";
  const params = new URLSearchParams({
    text,
    url: shareUrl,
    hashtags,
  });
  return `https://x.com/intent/post?${params.toString()}`;
}
