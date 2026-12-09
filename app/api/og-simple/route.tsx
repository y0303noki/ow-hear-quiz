import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const heroName = searchParams.get("name") || "Test";
    const roleJa = searchParams.get("role") || "Role";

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
            fontSize: "72px",
            fontWeight: "bold",
          }}
        >
          <div>VALORANTプレイヤー向け OWヒーロー診断</div>
          <div style={{ marginTop: "40px" }}>{heroName}</div>
          <div style={{ fontSize: "36px", marginTop: "20px", color: "#ef4444" }}>{roleJa}</div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (error) {
    console.error("OG image generation error:", error);
    return new Response("Failed to generate image", { status: 500 });
  }
}
