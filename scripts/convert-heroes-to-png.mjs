import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const heroesDir = "public/heroes";
const outputDir = "public/heroes-og";

// Get all webp files
const files = fs.readdirSync(heroesDir).filter((f) => f.endsWith(".webp"));

console.log(`Converting ${files.length} hero images to PNG...`);

let converted = 0;
for (const file of files) {
  const heroId = file.replace(".webp", "");
  const inputPath = path.join(heroesDir, file);
  const outputPath = path.join(outputDir, `${heroId}.png`);

  try {
    // Convert webp to png at 400x400 using ImageMagick or ffmpeg
    // Try ffmpeg first (more likely to be available)
    execSync(
      `ffmpeg -i "${inputPath}" -vf scale=400:400 "${outputPath}" -y 2>/dev/null`,
      { stdio: "ignore" }
    );
    converted++;
  } catch (e) {
    // Try ImageMagick convert
    try {
      execSync(
        `convert "${inputPath}" -resize 400x400 "${outputPath}" 2>/dev/null`,
        { stdio: "ignore" }
      );
      converted++;
    } catch (e2) {
      console.warn(`Failed to convert ${file}`);
    }
  }
}

console.log(`✓ Converted ${converted}/${files.length} images to PNG`);
