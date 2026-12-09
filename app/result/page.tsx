"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, Suspense } from "react";

function ResultRedirect() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const encoded = searchParams.get("a");
    if (encoded) {
      // Redirect old /result?a=... format to new /result/[code] format
      router.replace(`/result/${encoded}`);
    } else {
      router.replace("/");
    }
  }, [searchParams, router]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-950 flex items-center justify-center">
      <div className="text-white">リダイレクト中...</div>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-950 flex items-center justify-center">
          <div className="text-white">読み込み中...</div>
        </div>
      }
    >
      <ResultRedirect />
    </Suspense>
  );
}
