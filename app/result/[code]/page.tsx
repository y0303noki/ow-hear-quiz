import { Metadata } from "next";
import { decodeAnswers } from "@/app/lib/shareUtils";
import { scoreQuizWithBottom } from "@/app/lib/scorer";
import SharedResultClient from "./SharedResultClient";

type Props = {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const resolvedParams = await params;
    const answers = decodeAnswers(decodeURIComponent(resolvedParams.code));
    if (!answers) {
      return {
        title: "診断結果 | OWヒーロー診断",
      };
    }

    const result = scoreQuizWithBottom(answers);
    const topHero = result.top3[0];
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://ow-hear-quiz.vercel.app";

    const ogParams = new URLSearchParams({
      hero: topHero.id,
      name: topHero.name_ja,
      role: topHero.role_ja,
    });

    if (result.top3[1]) {
      ogParams.append("second", result.top3[1].name_ja);
    }
    if (result.top3[2]) {
      ogParams.append("third", result.top3[2].name_ja);
    }

    // Using og-simple temporarily due to base64 image size limits
    // Full hero image version requires further optimization
    const ogImageUrl = `${baseUrl}/api/og-simple?${ogParams.toString()}`;

    return {
      title: `${topHero.name_ja}（${topHero.role_ja}） | OWヒーロー診断`,
      description: `あなたにぴったりのOWヒーローは${topHero.name_ja}です！`,
      openGraph: {
        title: `私にぴったりのOWヒーローは【${topHero.name_ja}（${topHero.role_ja}）】`,
        description: "VALORANTプレイヤー向け OWヒーロー診断",
        images: [
          {
            url: ogImageUrl,
            width: 1200,
            height: 630,
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: `私にぴったりのOWヒーローは【${topHero.name_ja}（${topHero.role_ja}）】`,
        description: "VALORANTプレイヤー向け OWヒーロー診断",
        images: [ogImageUrl],
      },
    };
  } catch (error) {
    console.error("Failed to generate metadata:", error);
    return {
      title: "診断結果 | OWヒーロー診断",
    };
  }
}

export default async function SharedResultPage({ params }: Props) {
  const resolvedParams = await params;
  return <SharedResultClient code={resolvedParams.code} />;
}
