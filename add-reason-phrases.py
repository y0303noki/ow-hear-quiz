#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import json

# Load data
with open('data/quiz-data.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Add reason phrases to questions
reason_phrases = {
    "q1": {
        "duelist": "デュエリストとして先頭で撃ち合う",
        "initiator": "イニシエーターとして索敵や妨害で仕掛ける",
        "controller": "コントローラーとしてエリアを管理する",
        "sentinel": "センチネルとして守りを固める",
        "flex": "フレックスとして柔軟に立ち回る",
    },
    "q2_archetypes": {
        "mobility": "高速移動で先に仕掛けるタイプ。機動力を活かした立ち回りが得意",
        "skirmish": "撃ち合いで押し切るタイプ。正面からの撃ち合いで勝負",
        "explosive": "爆発・範囲攻撃で崩すタイプ。範囲ダメージでまとめて倒す",
        "disrupt": "裏をかいたり妨害したりするタイプ。相手を惑わせて前線を崩す",
        "recon_sniper": "索敵して正確に仕留めるタイプ。情報収集と精密射撃を組み合わせる",
        "area_support": "エリアを管理して味方を支えるタイプ。設置物や回復で空間をコントロール",
    },
    "q3": {
        "close": "近距離での戦闘を好む",
        "mid": "中距離での撃ち合いを好む",
        "long": "遠距離からの狙撃を好む",
        "any": "距離より位置取りやアビリティ重視",
    },
    "q4": {
        "high": "精密なエイムでヘッドショットを狙う",
        "normal": "標準的なエイムで立ち回る",
        "low": "エイムよりアビリティや立ち回りで勝負",
    },
    "q5": {
        "front": "最前線で戦う",
        "flank": "側面や裏取りで奇襲",
        "back": "後方から味方を見守る",
    },
    "q6": {
        "kill": "自分でキルを取ることを重視",
        "assist": "味方のキルを作り出すことを重視",
        "protect": "味方を守り、立て直すことを重視",
    },
    "q7": {
        "mobile": "ダッシュや飛行など高い機動力",
        "normal": "標準的な移動速度",
        "anchor": "あまり動かず場所を取る",
    },
    "q8": {
        "attack": "攻めでの立ち回りが得意",
        "defense": "守りでの立ち回りが得意",
        "both": "攻守どちらも得意",
    },
    "q9": {
        "precise": "一発の精密なショットが気持ちいい",
        "spray": "撃ち続けて削るのが気持ちいい",
        "aoe": "爆発や範囲でまとめて当てるのが気持ちいい",
        "melee": "殴る・体当たり・近接が気持ちいい",
        "support": "回復やバフで味方を生かすのが気持ちいい",
    },
    "q10": {
        "skill": "個人の技術でねじ伏せる勝ち方が好き",
        "team": "連携して仕掛ける勝ち方が好き",
        "deny": "相手の動きを封じる勝ち方が好き",
        "survive": "粘って生き残る勝ち方が好き",
    },
}

# Add reason_phrase to each question's choices
for question in data['questions']:
    qid = question['id']
    
    if qid == 'q2':
        # Add archetype phrases to Q2
        if 'archetypes' not in question:
            question['archetypes'] = {}
        question['reason_archetypes'] = reason_phrases['q2_archetypes']
    elif qid in reason_phrases:
        # Add reason_phrase to each choice
        if 'choices' in question:
            for choice in question['choices']:
                if choice['id'] in reason_phrases[qid]:
                    choice['reason_phrase'] = reason_phrases[qid][choice['id']]

# Save updated data
with open('data/quiz-data.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)

print("Added reason phrases to questions")
