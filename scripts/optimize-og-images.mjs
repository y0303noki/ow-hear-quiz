import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const outputDir = "public/heroes-og";

// Get all png files
const files = fs.readdirSync(outputDir).filter((f) => f.endsWith(".png"));

console.log(`Optimizing ${files.length} PNG images to 300x300...`);

let optimized = 0;
for (const file of files) {
  const filePath = path.join(outputDir, file);
  const tempPath = path.join(outputDir, `temp_${file}`);

  try {
    // Resize to 300x300 and optimize
    execSync(
      `ffmpeg -i "${filePath}" -vf scale=300:300 -pix_fmt rgb24 "${tempPath}" -y 2>/dev/null`,
      { stdio: "ignore" }
    );
    fs.renameSync(tempPath, filePath);
    optimized++;
  } catch (e) {
    console.warn(`Failed to optimize ${file}`);
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
  }
}

console.log(`✓ Optimized ${optimized}/${files.length} images`);
