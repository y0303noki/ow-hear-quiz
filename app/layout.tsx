import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VALORANTプレイヤー向け オーバーウォッチ ヒーロー診断",
  description:
    "VALORANTのプレイスタイルから、あなたにぴったりのオーバーウォッチヒーローを診断します。",
  openGraph: {
    title: "VALORANTプレイヤー向け OWヒーロー診断",
    description:
      "VALORANTのプレイスタイルから、あなたにぴったりのオーバーウォッチヒーローを診断します。",
    type: "website",
    locale: "ja_JP",
    url: "https://ow-hear-quiz.vercel.app",
    siteName: "OWヒーロー診断",
  },
  twitter: {
    card: "summary_large_image",
    title: "VALORANTプレイヤー向け OWヒーロー診断",
    description:
      "VALORANTのプレイスタイルから、あなたにぴったりのオーバーウォッチヒーローを診断します。",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
