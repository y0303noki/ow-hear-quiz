import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import fs from "fs";
import path from "path";
import { decodeAnswers } from "../../../lib/shareUtils";
import { scoreQuizWithBottom } from "../../../lib/scorer";
import quizData from "../../../../data/quiz-data.json";

export const runtime = "nodejs";

const validHeroIds = new Set(quizData.heroes.map((h) => h.id));

function getRoleColor(roleJa: string): string {
  if (roleJa === "タンク") return "#fbbf24";
  if (roleJa === "ダメージ") return "#ef4444";
  if (roleJa === "サポート") return "#22c55e";
  return "#a855f7";
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const resolvedParams = await params;
    const code = decodeURIComponent(resolvedParams.code);

    // Decode answers and score
    const answers = decodeAnswers(code);
    if (!answers || answers.length === 0) {
      return new Response("Invalid code", { status: 400 });
    }

    const result = scoreQuizWithBottom(answers);
    const topHero = result.top3[0];
    const secondHero = result.top3[1];
    const thirdHero = result.top3[2];

    // Validate hero ID (prevent path traversal)
    if (!validHeroIds.has(topHero.id)) {
      return new Response("Invalid hero", { status: 400 });
    }

    const roleColor = getRoleColor(topHero.role_ja);

    // Load subset font from filesystem
    const fontPath = path.join(
      process.cwd(),
      "public/fonts/NotoSansJP-Bold.ttf"
    );
    const fontData = fs.readFileSync(fontPath);

    // Load hero image (PNG for Satori compatibility)
    const heroImagePath = path.join(
      process.cwd(),
      `public/heroes-og/${topHero.id}.png`
    );
    let heroImageBase64 = "";
    try {
      const imgBuffer = fs.readFileSync(heroImagePath);
      heroImageBase64 = `data:image/png;base64,${imgBuffer.toString("base64")}`;
    } catch (e) {
      console.error("Failed to load hero image:", e);
    }

    // Wrap ImageResponse in try/catch to handle Satori errors
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            backgroundColor: "#0f172a",
            padding: "50px 60px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "20px",
              width: "100%",
            }}
          >
            {/* Title */}
            <div
              style={{
                display: "flex",
                fontSize: 36,
                fontWeight: 700,
                color: "#e2e8f0",
                marginTop: "0px",
                marginBottom: "10px",
              }}
            >
              VALORANTプレイヤー向け OWヒーロー診断
            </div>

            {/* Hero Image */}
            {heroImageBase64 && (
              <img
                src={heroImageBase64}
                width={220}
                height={220}
                style={{
                  borderRadius: "16px",
                  border: `4px solid ${roleColor}`,
                }}
                alt={topHero.name_ja}
              />
            )}

            {/* Hero Name */}
            <div
              style={{
                display: "flex",
                fontSize: 56,
                fontWeight: 700,
                color: "#ffffff",
                marginTop: "10px",
              }}
            >
              {topHero.name_ja}
            </div>

            {/* Role */}
            <div
              style={{
                display: "flex",
                fontSize: 32,
                fontWeight: 600,
                color: roleColor,
              }}
            >
              {topHero.role_ja}
            </div>

            {/* 2nd and 3rd place */}
            {secondHero && thirdHero && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  gap: "24px",
                  marginTop: "12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: 24,
                    color: "#94a3b8",
                  }}
                >
                  2位: {secondHero.name_ja}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 24,
                    color: "#94a3b8",
                  }}
                >
                  3位: {thirdHero.name_ja}
                </div>
              </div>
            )}
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts: [
          {
            name: "Noto Sans JP",
            data: fontData,
            weight: 700,
            style: "normal",
          },
        ],
      }
    );
  } catch (error) {
    console.error("OG image generation error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(`Error generating OG image: ${errorMessage}`, {
      status: 500,
      headers: { "Content-Type": "text/plain" },
    });
  }
}
