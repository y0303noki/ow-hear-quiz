import { readFileSync, writeFileSync } from "fs";

const path = "./data/quiz-data.json";
const data = JSON.parse(readFileSync(path, "utf8"));

const Q9_CHOICES = [
  {
    id: "aoe",
    label: "範囲ダメージ：ペイントシェル・ショックダート・フラグ/メント・アフターショック",
    reason_phrase: "範囲ダメージのアビリティが好み",
    heroes: [
      "anran",
      "bastion",
      "domina",
      "echo",
      "junkrat",
      "mauga",
      "mizuki",
      "pharah",
      "reaper",
      "roadhog",
      "venture",
      "wuyang",
    ],
  },
  {
    id: "cc",
    label: "足止め・視界を奪う：フラッシュポイント・フォールトライン・スロウオーブ・リレーボルト",
    reason_phrase: "足止めや視界を奪うアビリティが好み",
    heroes: [
      "ana",
      "brigitte",
      "cassidy",
      "dmon",
      "doomfist",
      "hazard",
      "junkerqueen",
      "ramattra",
      "sombra",
    ],
  },
  {
    id: "recon",
    label: "索敵・情報：リコンボルト・プラウラー・スパイカメラ・オウルドローン",
    reason_phrase: "索敵や情報を取るアビリティが好み",
    heroes: ["ashe", "freja", "hanzo", "sierra", "sojourn", "widowmaker"],
  },
  {
    id: "heal",
    label: "回復・蘇生：ヒーリングオーブ・リザレクション・リグロウス・ピック・ミー・アップ",
    reason_phrase: "回復や蘇生のアビリティが好み",
    heroes: [
      "baptiste",
      "doctrine",
      "illari",
      "jetpackcat",
      "juno",
      "kiriko",
      "lifeweaver",
      "lucio",
      "mercy",
      "moira",
      "zenyatta",
    ],
  },
  {
    id: "hold",
    label: "壁・スモークで場所を守る：バリアオーブ・スカイスモーク・タレット・バリアメッシュ",
    reason_phrase: "壁やスモークで場所を守るアビリティが好み",
    heroes: [
      "mei",
      "orisa",
      "reinhardt",
      "sigma",
      "symmetra",
      "torbjorn",
      "winston",
      "zarya",
    ],
  },
  {
    id: "mobility",
    label: "素早く動く：テイルウィンド・アップドラフト・ハイギア・ゲートクラッシュ",
    reason_phrase: "素早く動くアビリティが好み",
    heroes: [
      "dva",
      "emre",
      "genji",
      "shion",
      "soldier76",
      "tracer",
      "vendetta",
      "wreckingball",
    ],
  },
];

const allMapped = Q9_CHOICES.flatMap((c) => c.heroes);
const heroIds = data.heroes.map((h) => h.id);
const missing = heroIds.filter((id) => !allMapped.includes(id));
const dupes = allMapped.filter((id, i) => allMapped.indexOf(id) !== i);
const unknown = allMapped.filter((id) => !heroIds.includes(id));
if (missing.length || dupes.length || unknown.length) {
  console.error({ missing, dupes, unknown });
  process.exit(1);
}

const WEIGHT = 12;
const q9 = data.questions.find((q) => q.id === "q9");
q9.text = "アビリティで一番気持ちいいのは？";
q9.weight = WEIGHT;
q9.choices = Q9_CHOICES.map(({ id, label, reason_phrase, heroes }) => ({
  id,
  label,
  scores: Object.fromEntries(heroes.map((h) => [h, WEIGHT])),
  reason_phrase,
}));

const profileByHero = Object.fromEntries(
  Q9_CHOICES.flatMap((c) => c.heroes.map((h) => [h, c.id]))
);
for (const hero of data.heroes) {
  hero.profile.q9 = profileByHero[hero.id];
}

const q6 = data.questions.find((q) => q.id === "q6");
const protect = q6.choices.find((c) => c.id === "protect");
protect.label = "サイトを守ったり、回復・蘇生で立て直す";
protect.reason_phrase = "サイトを守ったり、回復・蘇生で立て直すのが好み";

// q10: deny = brains / reads / mind games (keep id; scores still fit traps/CC/setup)
const q10 = data.questions.find((q) => q.id === "q10");
const deny = q10.choices.find((c) => c.id === "deny");
deny.label = "頭脳戦（読み・駆け引き）で勝つ";
deny.reason_phrase = "頭脳戦（読み・駆け引き）の勝ち方が好み";

// Soften 「得意」 wording in scoring rule (preference-aligned)
data.scoring.rule = data.scoring.rule.replace(
  "選んだ選択肢を得意とするヒーロー全員にその質問の配点を加算する",
  "選んだ選択肢に対応するヒーロー全員にその質問の配点を加算する"
);

data.version =
  "1.3.0-9q (q9 ability feel, q6 protect relabel, q10 deny→brains)";

writeFileSync(path, JSON.stringify(data, null, 1) + "\n");
console.log("Updated q9 + q6 protect + q10 deny + hero profiles");
console.log(
  "q9 sizes:",
  Q9_CHOICES.map((c) => `${c.id}:${c.heroes.length}`).join(", ")
);
