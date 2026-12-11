import quizData from "@/data/quiz-data.json";
import { Hero, Question } from "../../lib/types";
import { findSimilarHeroes } from "../../lib/similarity";
import Link from "next/link";
import { notFound } from "next/navigation";

const data = quizData as any;
const heroes = data.heroes as Hero[];
const questions = data.questions as Question[];
const valorantAgents = data.valorant_agents;

// Generate static params for all heroes
export function generateStaticParams() {
  return heroes.map((hero) => ({
    id: hero.id,
  }));
}

// Generate metadata for each hero page
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hero = heroes.find((h) => h.id === id);
  if (!hero) {
    return {
      title: "ヒーローが見つかりません",
    };
  }

  return {
    title: `${hero.name_ja} - オーバーウォッチ ヒーロー詳細`,
    description: hero.blurb,
  };
}

// Get choice label for a question and choice ID
function getChoiceLabel(questionId: string, choiceId: string): string {
  const question = questions.find((q) => q.id === questionId);
  if (!question || !question.choices) return "";
  
  const choice = question.choices.find((c) => c.id === choiceId);
  return choice?.label || "";
}

// Generate recommendation text from profile
function generateRecommendations(hero: Hero): Array<{ text: string; weight: number }> {
  const recommendations: Array<{ text: string; weight: number }> = [];

  // Combined Q1: role × archetype
  const q1 = questions.find((q) => q.id === "q1");
  const q1Choice = q1?.choices?.find(
    (c) => c.role === hero.profile.q1 && c.archetype === hero.profile.q2
  );
  if (q1Choice?.label) {
    const roleJa = q1Choice.role_ja || getValorantRoleLabel(hero);
    recommendations.push({
      text: `VALORANTでは${roleJa}の「${q1Choice.label}」寄りの人`,
      weight: 22,
    });
  }

  // Q4: Aim confidence
  const q4Label = getChoiceLabel("q4", hero.profile.q4);
  if (q4Label === "かなりある。ヘッドショットを狙う") {
    recommendations.push({
      text: "精密なエイムでヘッドショットを狙うのが好みの人",
      weight: 8,
    });
  } else if (q4Label === "エイムより立ち回りやアビリティで勝ちたい") {
    recommendations.push({
      text: "エイムより立ち回りやアビリティで勝負したい人",
      weight: 8,
    });
  }

  // Q5: Position
  const q5Label = getChoiceLabel("q5", hero.profile.q5);
  if (q5Label === "いちばん前") {
    recommendations.push({
      text: "最前線で戦うのが好きな人",
      weight: 6,
    });
  } else if (q5Label === "側面・裏取り") {
    recommendations.push({
      text: "側面や裏取りで奇襲するのが好きな人",
      weight: 6,
    });
  } else if (q5Label === "後ろから味方を見る") {
    recommendations.push({
      text: "後方から味方を見守りたい人",
      weight: 6,
    });
  }

  // Q6: Role preference
  const q6Label = getChoiceLabel("q6", hero.profile.q6);
  if (q6Label === "自分でキルを取る") {
    recommendations.push({
      text: "自分でキルを取るのが好みの人",
      weight: 7,
    });
  } else if (q6Label === "味方のキルを作り出す") {
    recommendations.push({
      text: "味方のキルを作り出すのが好みの人",
      weight: 7,
    });
  } else if (q6Label === "サイトを守ったり、回復・蘇生で立て直す") {
    recommendations.push({
      text: "サイトを守ったり、回復・蘇生で立て直すのが好みの人",
      weight: 7,
    });
  }

  // Q7: Mobility
  const q7Label = getChoiceLabel("q7", hero.profile.q7);
  if (q7Label === "ダッシュや飛行など、素早く動き回りたい") {
    recommendations.push({
      text: "高い機動力で動き回りたい人",
      weight: 5,
    });
  } else if (q7Label === "あまり動かず、場所を取って戦いたい") {
    recommendations.push({
      text: "あまり動かず場所を取って戦いたい人",
      weight: 5,
    });
  }

  // Q9: Ability feel
  const q9Label = getChoiceLabel("q9", hero.profile.q9);
  if (q9Label.startsWith("範囲ダメージ")) {
    recommendations.push({
      text: "範囲ダメージのアビリティが好みの人",
      weight: 12,
    });
  } else if (q9Label.startsWith("足止め・視界を奪う")) {
    recommendations.push({
      text: "足止めや視界を奪うアビリティが好みの人",
      weight: 12,
    });
  } else if (q9Label.startsWith("索敵・情報")) {
    recommendations.push({
      text: "索敵や情報を取るアビリティが好みの人",
      weight: 12,
    });
  } else if (q9Label.startsWith("回復・蘇生")) {
    recommendations.push({
      text: "回復や蘇生のアビリティが好みの人",
      weight: 12,
    });
  } else if (q9Label.startsWith("壁・スモークで場所を守る")) {
    recommendations.push({
      text: "壁やスモークで場所を守るアビリティが好みの人",
      weight: 12,
    });
  } else if (q9Label.startsWith("素早く動く")) {
    recommendations.push({
      text: "素早く動くアビリティが好みの人",
      weight: 12,
    });
  }

  // Q10: Win style
  const q10Label = getChoiceLabel("q10", hero.profile.q10);
  if (q10Label === "個人の技術でねじ伏せる") {
    recommendations.push({
      text: "個人の技術でねじ伏せる勝ち方が好みの人",
      weight: 9,
    });
  } else if (q10Label === "連携して仕掛ける") {
    recommendations.push({
      text: "連携して仕掛ける勝ち方が好みの人",
      weight: 9,
    });
  } else if (q10Label === "頭脳戦（読み・駆け引き）で勝つ") {
    recommendations.push({
      text: "頭脳戦（読み・駆け引き）の勝ち方が好みの人",
      weight: 9,
    });
  } else if (q10Label === "粘って生き残る") {
    recommendations.push({
      text: "粘って生き残る勝ち方が好みの人",
      weight: 9,
    });
  }

  // Q11: Team role
  const q11Label = getChoiceLabel("q11", hero.profile.q11);
  if (q11Label) {
    recommendations.push({
      text: `チームでは「${q11Label}」タイプの人`,
      weight: 6,
    });
  }

  // Q12: gunfight preference (also carries distance feel)
  const q12Label = getChoiceLabel("q12", hero.profile.q12);
  if (q12Label) {
    recommendations.push({
      text:
        hero.profile.q12 === "any"
          ? "撃ち合いよりスキルで勝つのが好きな人"
          : `撃ち合いでは「${q12Label}」が好きな人`,
      weight: 7,
    });
  }

  // Sort by weight (highest first) and return
  return recommendations.sort((a, b) => b.weight - a.weight);
}

// Get VALORANT agents for the hero's archetypes (data lives on combined Q1)
function getValorantAgents(hero: Hero): Array<{ role: string; roleJa: string; agents: Array<{ name: string; archetype: string; level: number }> }> {
  const q1 = questions.find((q) => q.id === "q1");
  if (!q1 || !q1.archetypes || !q1.agent_archetype) return [];

  const agentArchetype = q1.agent_archetype;
  const archetypes = q1.archetypes;
  const longLabels = q1.archetypes_long || {};

  // Prefer agents matching the hero's VALORANT role × high-level archetypes
  const agentsByRole: { [role: string]: Array<{ name: string; archetype: string; archetypeJa: string; level: number }> } = {};

  for (const [archetype, level] of Object.entries(hero.q2_levels)) {
    if (level === 0) continue;

    const archetypeJa =
      archetypes[archetype] || longLabels[archetype] || archetype;

    for (const [agent, agentArch] of Object.entries(agentArchetype)) {
      if (agentArch !== archetype) continue;

      for (const [roleId, roleData] of Object.entries(valorantAgents)) {
        const roleInfo = roleData as any;
        const agentEntry = roleInfo.agents.find((a: any) => a[0] === agent);
        if (!agentEntry) continue;

        // Prefer the hero's own VALORANT role; still show others at lower priority via sort
        if (!agentsByRole[roleId]) {
          agentsByRole[roleId] = [];
        }
        agentsByRole[roleId].push({
          name: agentEntry[1],
          archetype: archetype,
          archetypeJa: archetypeJa,
          level: level,
        });
      }
    }
  }

  const result: Array<{ role: string; roleJa: string; agents: Array<{ name: string; archetype: string; level: number }> }> = [];
  const roleOrder = q1.role_order || Object.keys(agentsByRole);
  for (const roleId of roleOrder) {
    const agents = agentsByRole[roleId];
    if (!agents?.length) continue;
    const roleData = valorantAgents[roleId as keyof typeof valorantAgents] as any;
    if (!roleData) continue;

    const sortedAgents = agents.sort((a, b) => {
      if (a.level !== b.level) return b.level - a.level;
      return a.name.localeCompare(b.name, "ja");
    });

    result.push({
      role: roleId,
      roleJa: roleData.role_ja,
      agents: sortedAgents.map((a) => ({
        name: a.name,
        archetype: a.archetypeJa,
        level: a.level,
      })),
    });
  }

  return result;
}

// Get VALORANT role label
function getValorantRoleLabel(hero: Hero): string {
  const q1Choice = hero.profile.q1;
  const roleData = valorantAgents[q1Choice as keyof typeof valorantAgents] as any;
  return roleData?.role_ja || q1Choice;
}

export default async function HeroPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hero = heroes.find((h) => h.id === id);

  if (!hero) {
    notFound();
  }

  const recommendations = generateRecommendations(hero);
  const valorantRole = getValorantRoleLabel(hero);
  const valorantAgentGroups = getValorantAgents(hero);
  const similarHeroes = findSimilarHeroes(hero.id, 3);

  const roleColors: { [key: string]: string } = {
    tank: "border-blue-400 bg-blue-500/20",
    damage: "border-red-400 bg-red-500/20",
    support: "border-green-400 bg-green-500/20",
  };

  const roleTextColors: { [key: string]: string } = {
    tank: "text-blue-400",
    damage: "text-red-400",
    support: "text-green-400",
  };

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-4xl w-full mx-auto space-y-8">
        {/* Hero header */}
        <div className="flex flex-col items-center space-y-4">
          <div className={`rounded-lg border-2 p-8 ${roleColors[hero.role]}`}>
            <div className="text-center space-y-3">
              <h1 className="text-4xl md:text-5xl font-bold">{hero.name_ja}</h1>
              <p className="text-xl text-gray-400">{hero.name_en}</p>
              <div className={`inline-block px-4 py-1 rounded-full text-sm font-semibold ${roleTextColors[hero.role]}`}>
                {hero.role_ja}
              </div>
            </div>
          </div>
          <p className="text-center text-gray-300 max-w-2xl">{hero.blurb}</p>
          
          {/* Official link */}
          {hero.officialUrl && (
            <a
              href={hero.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-block px-6 py-2 rounded-lg border-2 ${roleColors[hero.role]} ${roleTextColors[hero.role]} hover:bg-opacity-30 transition-all font-semibold`}
            >
              公式ページで見る →
            </a>
          )}
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6 space-y-3">
            <h2 className="text-xl font-bold">こんな人におすすめ</h2>
            <ul className="space-y-2">
              {recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-blue-400 mt-1">•</span>
                  <span className="text-gray-300">{rec.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* VALORANT agents */}
        <div className="bg-gray-800 rounded-lg p-6 space-y-4">
          <h2 className="text-xl font-bold">バロだとこんなキャラの人</h2>
          <p className="text-sm text-gray-400">
            VALORANTでのロール：<span className="text-white">{valorantRole}</span>
          </p>
          {valorantAgentGroups.length > 0 && (
            <div className="space-y-4">
              {valorantAgentGroups.map((group) => (
                <div key={group.role} className="space-y-2">
                  <p className="text-sm font-bold text-gray-400">{group.roleJa}</p>
                  <div className="flex flex-wrap gap-2">
                    {group.agents.map((agent, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-700 rounded-lg px-3 py-2 text-sm"
                      >
                        <p className="font-bold">{agent.name}</p>
                        <p className="text-xs text-gray-400">{agent.archetype}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Similar heroes */}
        {similarHeroes.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold">似ているヒーロー</h2>
            <div className="grid grid-cols-3 gap-4">
              {similarHeroes.map((simHero) => (
                <Link
                  key={simHero.id}
                  href={`/hero/${simHero.id}`}
                  className={`flex flex-col items-center space-y-2 p-4 rounded-lg border-2 ${roleColors[simHero.role]} hover:border-opacity-80 transition-all`}
                >
                  <p className="text-sm font-bold text-center">{simHero.name_ja}</p>
                  <p className={`text-xs ${roleTextColors[simHero.role]}`}>{simHero.role_ja}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* CTA button */}
        <div className="text-center space-y-4">
          <Link
            href="/"
            className="inline-block bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-12 rounded-lg text-xl transition-all transform hover:scale-105 shadow-lg"
          >
            診断してみる
          </Link>
          <div>
            <Link
              href="/heroes"
              className="inline-block text-gray-400 hover:text-white transition-colors"
            >
              ← ヒーロー一覧に戻る
            </Link>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-xs text-gray-500 text-center pt-8">
          非公式ファンメイド診断です。
        </footer>
      </div>
    </div>
  );
}
