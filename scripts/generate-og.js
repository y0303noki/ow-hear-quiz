// Generate a generic OG image for static export
const fs = require('fs');
const path = require('path');

// Create a simple SVG OG image
const width = 1200;
const height = 630;

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .bg { fill: #0f172a; }
      .text-main { fill: #e2e8f0; font-family: sans-serif; font-weight: bold; font-size: 56px; }
      .text-sub { fill: #94a3b8; font-family: sans-serif; font-weight: 600; font-size: 32px; }
    </style>
  </defs>
  <rect class="bg" width="${width}" height="${height}"/>
  <text class="text-main" x="${width / 2}" y="280" text-anchor="middle">VALORANTプレイヤー向け</text>
  <text class="text-main" x="${width / 2}" y="350" text-anchor="middle">OWヒーロー診断</text>
  <text class="text-sub" x="${width / 2}" y="420" text-anchor="middle">あなたに合うヒーローを診断</text>
</svg>`;

const outputPath = path.join(process.cwd(), 'public', 'og-image.svg');
fs.writeFileSync(outputPath, svg);
console.log('Generated OG image:', outputPath);
