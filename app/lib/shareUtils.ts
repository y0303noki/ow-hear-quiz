import quizData from "@/data/quiz-data.json";
import { Answer } from "./types";

const data = quizData as any;
const q1 = data.questions.find((q: any) => q.id === "q1");
const agentArchetype: Record<string, string> = q1?.agent_archetype || {};
const agentRole: Record<string, string> = q1?.agent_role || {};
const validCombinedIds = new Set(
  (q1?.choices || []).map((c: any) => c.id as string)
);

const OLD_ROLES = new Set([
  "duelist",
  "initiator",
  "controller",
  "sentinel",
  "flex",
]);

function resolveArchetypeFromChoice(choiceId: string): string | null {
  if (agentArchetype[choiceId]) return agentArchetype[choiceId];

  // Group ids like duelist_mobility / flex_skirmish / initiator_disrupt
  const parts = choiceId.split("_");
  if (parts.length >= 2) {
    const maybeArch = parts.slice(1).join("_");
    if (
      [
        "mobility",
        "skirmish",
        "explosive",
        "disrupt",
        "recon_sniper",
        "area_support",
      ].includes(maybeArch)
    ) {
      return maybeArch;
    }
  }
  return null;
}

function resolveRoleFromLegacy(
  roleChoice: string,
  agentOrGroupId: string
): string | null {
  if (roleChoice && roleChoice !== "flex" && OLD_ROLES.has(roleChoice)) {
    return roleChoice;
  }
  // Flex (or unknown): prefer the agent's official role
  if (agentRole[agentOrGroupId]) return agentRole[agentOrGroupId];

  // Group id may already start with a role
  const parts = agentOrGroupId.split("_");
  if (parts.length >= 2 && OLD_ROLES.has(parts[0]) && parts[0] !== "flex") {
    return parts[0];
  }
  // flex_<archetype> group — pick first role that has that archetype combo
  const arch = resolveArchetypeFromChoice(agentOrGroupId);
  if (arch) {
    const match = (q1?.choices || []).find((c: any) => c.archetype === arch);
    return match?.role || null;
  }
  return null;
}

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

/**
 * Normalize answers for scoring.
 * - New format: q1=<role>_<archetype>, no q2
 * - Legacy: q1=<role>, q2=<agent|group> → q1=<role>_<archetype>
 * - Legacy q9 combat-feel ids → ability-feel ids (or dropped)
 * Drops q2 after migration. q2/q3/q8 remain intentional ID gaps.
 */
export function normalizeAnswers(answers: Answer[]): Answer[] {
  const q1Ans = answers.find((a) => a.questionId === "q1");
  const q2Ans = answers.find((a) => a.questionId === "q2");

  let migrated = answers;

  if (q1Ans && OLD_ROLES.has(q1Ans.choiceId) && q2Ans) {
    const arch = resolveArchetypeFromChoice(q2Ans.choiceId);
    const role = resolveRoleFromLegacy(q1Ans.choiceId, q2Ans.choiceId);
    if (arch && role) {
      const combined = `${role}_${arch}`;
      if (validCombinedIds.has(combined)) {
        migrated = answers.map((a) =>
          a.questionId === "q1"
            ? {
                ...a,
                choiceId: combined,
                choiceLabel: a.choiceLabel || combined,
              }
            : a
        );
      }
    }
  }

  // Already combined, or migration done — drop legacy q2
  migrated = migrated.filter((a) => a.questionId !== "q2");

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
