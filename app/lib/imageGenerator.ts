import { ScoredHero } from "./types";

export async function generateOgImage(
  hero: ScoredHero,
  secondPlace?: string,
  thirdPlace?: string
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d")!;

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 630);
  gradient.addColorStop(0, "#111827");
  gradient.addColorStop(1, "#0f172a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 630);

  // Role colors
  const roleColors: { [key: string]: string } = {
    タンク: "#3b82f6",
    ダメージ: "#ef4444",
    サポート: "#10b981",
  };
  const roleColor = roleColors[hero.role_ja] || "#ef4444";

  // Load hero image
  const heroImage = new Image();
  heroImage.crossOrigin = "anonymous";
  
  await new Promise<void>((resolve, reject) => {
    heroImage.onload = () => resolve();
    heroImage.onerror = () => resolve(); // Continue even if image fails
    heroImage.src = `/heroes/${hero.id}.webp`;
  });

  // Title
  ctx.fillStyle = "#e5e7eb";
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("VALORANTプレイヤー向け OWヒーロー診断", 600, 80);

  // Hero image with border
  if (heroImage.complete && heroImage.naturalHeight !== 0) {
    const imgSize = 300;
    const imgX = 200;
    const imgY = 165;

    // Border
    ctx.strokeStyle = roleColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgSize, imgSize, 16);
    ctx.stroke();

    // Image
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgSize, imgSize, 16);
    ctx.clip();
    ctx.drawImage(heroImage, imgX, imgY, imgSize, imgSize);
    ctx.restore();
  }

  // Hero name
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 72px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(hero.name_ja, 560, 260);

  // Role
  ctx.fillStyle = roleColor;
  ctx.font = "bold 36px sans-serif";
  ctx.fillText(hero.role_ja, 560, 320);

  // 2nd and 3rd place
  if (secondPlace || thirdPlace) {
    ctx.fillStyle = "#9ca3af";
    ctx.font = "28px sans-serif";
    let yPos = 380;
    if (secondPlace) {
      ctx.fillText(`2位: ${secondPlace}`, 560, yPos);
      yPos += 40;
    }
    if (thirdPlace) {
      ctx.fillText(`3位: ${thirdPlace}`, 560, yPos);
    }
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob!);
    }, "image/png");
  });
}
