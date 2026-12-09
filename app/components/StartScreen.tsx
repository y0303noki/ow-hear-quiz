interface StartScreenProps {
  onStart: () => void;
}

export default function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="max-w-2xl w-full space-y-8 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            VALORANTプレイヤー向け
          </h1>
          <h2 className="text-3xl md:text-4xl font-bold">
            オーバーウォッチ ヒーロー診断
          </h2>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 md:p-8 space-y-4">
          <p className="text-lg text-gray-300">
            VALORANTでのプレイスタイルから、
            <br className="hidden sm:inline" />
            あなたにぴったりのオーバーウォッチヒーローを診断します。
          </p>
          <p className="text-sm text-gray-400">
            10問の質問に答えると、あなたに合うヒーローとロールが分かります。
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={onStart}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-12 rounded-lg text-xl transition-all transform hover:scale-105 shadow-lg w-full sm:w-auto"
          >
            診断を始める
          </button>
          <div className="text-center">
            <a
              href="/heroes"
              className="inline-block text-gray-400 hover:text-white transition-colors text-sm"
            >
              ヒーローから探す →
            </a>
          </div>
        </div>

        <footer className="text-xs text-gray-500 pt-8">
          非公式ファンメイド診断です。イラストは非公式のファンアートです。
          <br />
          OverwatchはBlizzard Entertainment、VALORANTはRiot Gamesの商標です。
        </footer>
      </div>
    </div>
  );
}
