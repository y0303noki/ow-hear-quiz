import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VALORANTプレイヤー向け オーバーウォッチ ヒーロー診断",
  description: "VALORANTのプレイスタイルから、あなたにぴったりのオーバーウォッチヒーローを診断します。",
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
