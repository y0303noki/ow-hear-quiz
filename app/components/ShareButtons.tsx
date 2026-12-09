"use client";

import { useState } from "react";
import { Answer, ScoredHero } from "../lib/types";
import {
  generateShareUrl,
  generateXShareUrl,
  generateXShareText,
  encodeAnswers,
} from "../lib/shareUtils";

interface ShareButtonsProps {
  hero: ScoredHero;
  secondPlace?: string;
  thirdPlace?: string;
  answers: Answer[];
}

export default function ShareButtons({
  hero,
  secondPlace,
  thirdPlace,
  answers,
}: ShareButtonsProps) {
  const [showToast, setShowToast] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  const shareUrl = generateShareUrl(answers);

  const handleXShare = () => {
    const xUrl = generateXShareUrl(hero.name_ja, hero.role_ja, shareUrl);
    window.open(xUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const getOgImageUrl = () => {
    // Use the same code-based OG route as metadata
    const encoded = encodeAnswers(
      answers.map((a) => ({
        questionId: a.questionId,
        choiceId: a.choiceId,
        choiceLabel: a.choiceLabel,
      }))
    );
    return `/api/og/${encodeURIComponent(encoded)}`;
  };

  const handleImageShare = async () => {
    setIsGeneratingImage(true);
    try {
      const ogUrl = getOgImageUrl();
      const response = await fetch(ogUrl);
      const blob = await response.blob();

      const shareText = generateXShareText(hero.name_ja, hero.role_ja);
      const file = new File([blob], `ow-hero-${hero.id}.png`, {
        type: "image/png",
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          text: shareText,
          url: shareUrl,
          files: [file],
        });
      } else {
        // Fallback: download the image
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ow-hero-${hero.id}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Failed to share image:", error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSaveImage = async () => {
    setIsGeneratingImage(true);
    try {
      const ogUrl = getOgImageUrl();
      const response = await fetch(ogUrl);
      const blob = await response.blob();

      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

      if (isIOS) {
        // iOS Safari: open in new tab with save hint
        const url = URL.createObjectURL(blob);
        const newWindow = window.open(url, "_blank");
        if (newWindow) {
          setTimeout(() => {
            alert("長押しで画像を保存できます");
          }, 500);
        }
      } else {
        // Desktop/Android: download
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ow-hero-${hero.id}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Failed to save image:", error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
      <h3 className="text-sm font-semibold text-gray-300 text-center">
        結果をシェア
      </h3>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={handleXShare}
          className="bg-black hover:bg-gray-900 text-white font-semibold py-2 px-4 rounded-lg transition-all text-sm"
        >
          Xでシェア
        </button>
        <button
          onClick={handleImageShare}
          disabled={isGeneratingImage}
          className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-all text-sm"
        >
          {isGeneratingImage ? "生成中..." : "画像でシェア"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={handleSaveImage}
          disabled={isGeneratingImage}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-all text-sm"
        >
          {isGeneratingImage ? "生成中..." : "画像を保存"}
        </button>
        <button
          onClick={handleCopyLink}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-all text-sm"
        >
          リンクをコピー
        </button>
      </div>

      {/* Toast notification */}
      {showToast && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg text-sm z-50">
          リンクをコピーしました
        </div>
      )}
    </div>
  );
}
