// Generate default OG PNG using sharp
const sharp = require('sharp');
const path = require('path');

const width = 1200;
const height = 630;

const svg = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      @font-face {
        font-family: 'Noto Sans JP';
        font-weight: bold;
        src: url('file://${path.join(process.cwd(), 'public/fonts/NotoSansJP-Bold.ttf')}');
      }
      .bg { fill: #0f172a; }
      .text-main { 
        fill: #e2e8f0; 
        font-family: 'Noto Sans JP', sans-serif; 
        font-weight: bold; 
        font-size: 56px;
        text-anchor: middle;
      }
      .text-sub { 
        fill: #94a3b8; 
        font-family: 'Noto Sans JP', sans-serif; 
        font-weight: 600; 
        font-size: 32px;
        text-anchor: middle;
      }
    </style>
  </defs>
  <rect class="bg" width="${width}" height="${height}"/>
  <text class="text-main" x="${width / 2}" y="280">VALORANTプレイヤー向け</text>
  <text class="text-main" x="${width / 2}" y="350">OWヒーロー診断</text>
  <text class="text-sub" x="${width / 2}" y="420">あなたに合うヒーローを診断</text>
</svg>`;

sharp(Buffer.from(svg))
  .png()
  .toFile(path.join(process.cwd(), 'public', 'og-image.png'))
  .then(() => {
    console.log('Generated default OG PNG: public/og-image.png');
  })
  .catch(err => {
    console.error('Error generating OG PNG:', err);
    process.exit(1);
  });
