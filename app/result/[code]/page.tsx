import { Metadata } from "next";
import SharedResultClient from "./SharedResultClient";

type Props = {
  params: Promise<{ code: string }>;
};

export const metadata: Metadata = {
  title: "診断結果 | OWヒーロー診断",
  description: "VALORANTプレイヤー向け OWヒーロー診断の結果",
  openGraph: {
    title: "診断結果 | OWヒーロー診断",
    description: "VALORANTプレイヤー向け OWヒーロー診断",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "診断結果 | OWヒーロー診断",
    description: "VALORANTプレイヤー向け OWヒーロー診断",
    images: ["/og-image.svg"],
  },
};

export default async function SharedResultPage({ params }: Props) {
  const resolvedParams = await params;
  return <SharedResultClient code={resolvedParams.code} />;
}
