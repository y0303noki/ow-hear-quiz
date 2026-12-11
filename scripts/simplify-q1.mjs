import fs from 'fs';

const data = JSON.parse(fs.readFileSync('data/quiz-data.json', 'utf-8'));

console.log('Simplifying Q1 to 4-choice role question...\n');

// Find Q1
const q1Index = data.questions.findIndex(q => q.id === 'q1');
if (q1Index === -1) {
  console.error('Q1 not found!');
  process.exit(1);
}

// Count heroes per role for scores
const roleHeroes = {
  duelist: [],
  initiator: [],
  controller: [],
  sentinel: []
};

for (const hero of data.heroes) {
  const valRole = hero.profile.q1;
  if (roleHeroes[valRole]) {
    roleHeroes[valRole].push(hero.id);
  }
}

console.log('Heroes per role:');
for (const [role, heroes] of Object.entries(roleHeroes)) {
  console.log(`  ${role}: ${heroes.length} heroes`);
}

// Create new Q1
const newQ1 = {
  id: 'q1',
  text: 'VALORANTでよく使うロールは？',
  weight: 22,
  choices: [
    {
      id: 'duelist',
      label: 'デュエリスト',
      scores: Object.fromEntries(roleHeroes.duelist.map(id => [id, 22])),
      reason_phrase: 'VALORANTではデュエリストをよく使う'
    },
    {
      id: 'initiator',
      label: 'イニシエーター',
      scores: Object.fromEntries(roleHeroes.initiator.map(id => [id, 22])),
      reason_phrase: 'VALORANTではイニシエーターをよく使う'
    },
    {
      id: 'controller',
      label: 'コントローラー',
      scores: Object.fromEntries(roleHeroes.controller.map(id => [id, 22])),
      reason_phrase: 'VALORANTではコントローラーをよく使う'
    },
    {
      id: 'sentinel',
      label: 'センチネル',
      scores: Object.fromEntries(roleHeroes.sentinel.map(id => [id, 22])),
      reason_phrase: 'VALORANTではセンチネルをよく使う'
    }
  ]
};

// Replace Q1
data.questions[q1Index] = newQ1;

// Update scoring description
data.scoring.rule = '各質問には配点（weight）がある。Q1はVALORANTロールの4択質問で、選んだロールに対応するヒーローに22点を加算する。Q4〜Q7・Q9〜Q13は、選んだ選択肢に対応するヒーロー全員にその質問の配点を加算する。Q2・Q3・Q8は欠番（既存共有URL互換のためIDは振り直さない。旧URLのq1の組み合わせID（例：duelist_mobility）やq1+q2はロールへ変換する）。Q11はチーム立ち位置、Q12は印象的なシーン。全10問の合計点がいちばん高いヒーローが結果。2位・3位も同じ並び順で決める。';

// Remove combined_q1_max (no longer needed)
delete data.scoring.combined_q1_max;

// Keep question_weights as is (q1: 10 is override by weight in question)
// Actually, update it to reflect the actual weight
data.scoring.question_weights.q1 = 22;

// Write output
fs.writeFileSync('data/quiz-data.json', JSON.stringify(data, null, 1) + '\n');

console.log('\n✓ Q1 simplified to 4-choice role question');
console.log('✓ Scores assigned based on hero profile.q1');
console.log('✓ Weight kept at 22');
console.log('✓ quiz-data.json updated');
