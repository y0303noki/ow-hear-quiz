import { scoreQuiz } from './app/lib/scorer.ts';

// Test case from the Python scorer
const testAnswers = [
  { questionId: 'q1', choiceId: 'duelist', choiceLabel: 'デュエリスト' },
  { questionId: 'q2', choiceId: 'jett', choiceLabel: 'ジェット' },
  { questionId: 'q3', choiceId: 'mid', choiceLabel: '中距離' },
  { questionId: 'q4', choiceId: 'high', choiceLabel: 'かなりある。ヘッドショットを狙う' },
  { questionId: 'q5', choiceId: 'flank', choiceLabel: '側面・裏取り' },
  { questionId: 'q6', choiceId: 'kill', choiceLabel: '自分でキルを取る' },
  { questionId: 'q7', choiceId: 'mobile', choiceLabel: 'ダッシュや飛行など、素早く動き回りたい' },
  { questionId: 'q8', choiceId: 'attack', choiceLabel: 'アタック（攻め）' },
  { questionId: 'q9', choiceId: 'precise', choiceLabel: '一発の精密なショット' },
  { questionId: 'q10', choiceId: 'skill', choiceLabel: '個人の技術でねじ伏せる' },
];

console.log('Testing scorer with sample answers...\n');
console.log('Answers:', testAnswers.map(a => a.choiceId).join(' '), '\n');

const results = scoreQuiz(testAnswers, 'web');

console.log('Top 3 Results:\n');
results.forEach((hero, idx) => {
  console.log(`${idx + 1}位: ${hero.name_ja}（${hero.role_ja}） - ${hero.score}点`);
  console.log(`   ${hero.blurb}`);
  if (hero.reasons.length > 0) {
    console.log('   理由:');
    hero.reasons.forEach(r => console.log(`   • ${r}`));
  }
  console.log('');
});

console.log('Expected from Python scorer (duelist jett mid high flank kill mobile attack precise skill):');
console.log('Should match if scoring logic is correct.');
