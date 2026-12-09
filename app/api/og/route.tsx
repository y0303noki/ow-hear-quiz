import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const heroId = searchParams.get("hero");
    const heroName = searchParams.get("name");
    const roleJa = searchParams.get("role");
    const second = searchParams.get("second");
    const third = searchParams.get("third");

    if (!heroId || !heroName || !roleJa) {
      return new Response("Missing parameters", { status: 400 });
    }

    const fontPath = path.join(process.cwd(), "public/fonts/NotoSansJP-Bold.ttf");
    const fontData = fs.readFileSync(fontPath);

    const heroImagePath = path.join(process.cwd(), `public/heroes-og/${heroId}.png`);
    let heroImageData: Buffer | null = null;
    try {
      heroImageData = fs.readFileSync(heroImagePath);
    } catch {
      // Continue without image
    }

    const roleColors: { [key: string]: string } = {
      タンク: "#3b82f6",
      ダメージ: "#ef4444",
      サポート: "#10b981",
    };

    const roleColor = roleColors[roleJa] || "#ef4444";

    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "630px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(to bottom, #111827, #0f172a)",
            color: "white",
            fontFamily: '"Noto Sans JP"',
            padding: "60px",
          }}
        >
          <div
            style={{
              fontSize: "36px",
              fontWeight: "bold",
              marginBottom: "40px",
              color: "#e5e7eb",
            }}
          >
            VALORANTプレイヤー向け OWヒーロー診断
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "60px",
            }}
          >
            {heroImageData && (
              <img
                src={`data:image/png;base64,${heroImageData.toString("base64")}`}
                width="300"
                height="300"
                style={{
                  borderRadius: "16px",
                  border: `4px solid ${roleColor}`,
                }}
                alt={heroName}
              />
            )}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              }}
            >
              <div
                style={{
                  fontSize: "72px",
                  fontWeight: "bold",
                  color: "white",
                }}
              >
                {heroName}
              </div>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: "bold",
                  color: roleColor,
                }}
              >
                {roleJa}
              </div>
              {(second || third) && (
                <div
                  style={{
                    fontSize: "28px",
                    color: "#9ca3af",
                    marginTop: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {second && <div>2位: {second}</div>}
                  {third && <div>3位: {third}</div>}
                </div>
              )}
            </div>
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
    return new Response("Failed to generate image", { status: 500 });
  }
}
