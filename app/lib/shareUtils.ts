import { Answer } from "./types";

// Encode answers to a compact URL-safe string
export function encodeAnswers(answers: Answer[]): string {
  // Format: questionId-choiceId pairs joined by comma
  // Example: q1-duelist,q2-jett,q12-rifle
  const encoded = answers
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
      const [questionId, choiceId] = pair.split("-");
      if (!questionId || !choiceId) return null;
      answers.push({ questionId, choiceId, choiceLabel: "" });
    }

    return answers;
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
