(() => {
  'use strict';

  /* =====================================================================
     CONFIG: ゲーム全体・キャラ・武器・アセット差し替え設定
     =====================================================================
     ComfyUI 等で作ったドット絵PNGを assets/ に置いたあと、
     対象の enabled を true にし、frameWidth / frameHeight 等を合わせてください。
     初期状態（enabled: false）は画像ファイルが存在しなくてもエラーを出さず
     仮のHD-2D風ドット絵図形で動作します。
  */
  const CONFIG = {
    VIRTUAL_WIDTH: 480,
    VIRTUAL_HEIGHT: 270,
    FIXED_DT: 1 / 60,
    MAX_FRAME_DT: 0.05,
    TILE_SIZE: 16,
    STAGE_HEIGHT: 270,

    // 物理・アクション手触りパラメータ
    PHYSICS: {
      GRAVITY: 960,
      MAX_FALL_SPEED: 380,
      MOVE_SPEED: 136,
      DASH_SPEED: 190,
      GROUND_ACCEL: 1150,
      GROUND_DECEL: 1250,
      AIR_ACCEL: 820,
      AIR_DECEL: 260,
      JUMP_VELOCITY: -385,
      JUMP_CUT_MULTIPLIER: 0.48,
      STOMP_BOUNCE_VELOCITY: -255,
      COYOTE_TIME: 0.10,          // 足場から離れた直後のジャンプ猶予（秒）
      JUMP_BUFFER_TIME: 0.12,     // 着地直前の先行入力保持時間（秒）
      HURT_INVINCIBLE_TIME: 1.25, // ダメージ後の無敵時間（秒）
      STAR_INVINCIBLE_TIME: 10.0, // 無敵アイテムの持続時間（秒）
      INITIAL_LIVES: 3,
      MAX_HP: 3,
    },

    // キャラクター定義（2キャラ × 3武器: 役割・ダメージ差を明確化）
    CHARACTERS: {
      boy: {
        id: 'boy',
        label: 'BOY',
        name: '壱織',
        weapons: [
          { id: 'stick', name: '木の棒', icon: '┃', color: '#c48a47', type: 'melee', duration: 0.16, cooldown: 0.22, damage: 1 },
          { id: 'slingshot', name: 'パチンコ', icon: '●', color: '#d8dee9', type: 'slingshot', duration: 0.12, cooldown: 0.22, damage: 2 },
          { id: 'boomerang', name: 'ブーメラン', icon: '◗', color: '#6ce5ff', type: 'boomerang', duration: 0.14, cooldown: 0.30, damage: 3 },
        ],
      },
      girl: {
        id: 'girl',
        label: 'GIRL',
        name: '天響',
        weapons: [
          { id: 'ribbon', name: 'リボン', icon: '〜', color: '#ff8ec6', type: 'meleeWide', duration: 0.20, cooldown: 0.24, damage: 1 },
          { id: 'bubble', name: 'しゃぼん玉', icon: '○', color: '#9ef2ff', type: 'bubble', duration: 0.14, cooldown: 0.24, damage: 2 },
          { id: 'marble', name: 'ビー玉', icon: '∴', color: '#98ffbe', type: 'marble', duration: 0.14, cooldown: 0.32, damage: 2 },
        ],
      },
    },

    // アセット差し替え設定
    ASSETS: {
      boy: {
        enabled: true,
        src: 'assets/character/iori_sheet.png',
        cols: 6,
        rows: 5,
        drawHeight: 46, // 弟（壱織）はお姉ちゃんより少し小さめ
        // 各行の役割: 0=待機, 1=移動, 2=ジャンプ, 3=攻撃, 4=ダメージ
        rowsMap: { idle: 0, walk: 1, jump: 2, attack: 3, damage: 4 },
      },
      girl: {
        enabled: true,
        src: 'assets/character/amane_sheet.png',
        cols: 6,
        rows: 5,
        drawHeight: 52, // お姉ちゃん（天響）
        rowsMap: { idle: 0, walk: 1, jump: 2, attack: 3, damage: 4 },
      },
      // 変身後（無敵化）スプライトシート
      boyTransform: {
        enabled: true,
        src: 'assets/character/iori_change_sheet.png',
        cols: 6,
        rows: 5,
        drawHeight: 48,
        rowsMap: { idle: 0, walk: 1, jump: 2, attack: 3, damage: 4 },
      },
      girlTransform: {
        enabled: true,
        src: 'assets/character/amane_change_sheet.png',
        cols: 6,
        rows: 5,
        drawHeight: 54,
        rowsMap: { idle: 0, walk: 1, jump: 2, attack: 3, damage: 4 },
      },
      // ステージ1〜10 多重スクロール背景・地面
      stage1Far:    { enabled: true,  src: 'assets/background/bg_stage1_far.jpg' },
      stage1Mid:    { enabled: true,  src: 'assets/background/bg_stage1_mid.png' },
      stage1Ground: { enabled: true,  src: 'assets/background/bg_stage1_ground.png' },

      stage2Far:    { enabled: true,  src: 'assets/background/bg_stage2_far.jpeg' },
      stage2Mid:    { enabled: true,  src: 'assets/background/bg_stage2_mid.png' },
      stage2Ground: { enabled: true,  src: 'assets/background/bg_stage2_ground.png' },

      stage3Far:    { enabled: true,  src: 'assets/background/bg_stage3_far.jpeg' },
      stage3Mid:    { enabled: true,  src: 'assets/background/bg_stage3_mid.png' },
      stage3Ground: { enabled: true,  src: 'assets/background/bg_stage3_ground.png' },

      stage4Far:    { enabled: true,  src: 'assets/background/bg_stage4_far.jpeg' },
      stage4Mid:    { enabled: true,  src: 'assets/background/bg_stage4_mid.png' },
      stage4Ground: { enabled: true,  src: 'assets/background/bg_stage4_ground.png' },

      stage5Far:    { enabled: true,  src: 'assets/background/bg_stage5_far.jpeg' },
      stage5Mid:    { enabled: true,  src: 'assets/background/bg_stage5_mid.png' },
      stage5Ground: { enabled: true,  src: 'assets/background/bg_stage5_ground.png' },

      stage6Far:    { enabled: true,  src: 'assets/background/bg_stage6_far.jpeg' },
      stage6Mid:    { enabled: true,  src: 'assets/background/bg_stage6_mid.png' },
      stage6Ground: { enabled: true,  src: 'assets/background/bg_stage6_ground.png' },

      stage7Far:    { enabled: true,  src: 'assets/background/bg_stage7_far.jpeg' },
      stage7Mid:    { enabled: true,  src: 'assets/background/bg_stage7_mid.png' },
      stage7Ground: { enabled: true,  src: 'assets/background/bg_stage7_ground.png' },

      stage8Far:    { enabled: true,  src: 'assets/background/bg_stage8_far.jpeg' },
      stage8Mid:    { enabled: true,  src: 'assets/background/bg_stage8_mid.png' },
      stage8Ground: { enabled: true,  src: 'assets/background/bg_stage8_ground.png' },

      stage9Far:    { enabled: true,  src: 'assets/background/bg_stage9_far.jpeg' },
      stage9Mid:    { enabled: true,  src: 'assets/background/bg_stage9_mid.png' },
      stage9Ground: { enabled: true,  src: 'assets/background/bg_stage9_ground.png' },

      stage10Far:    { enabled: true, src: 'assets/background/bg_stage10_far.jpeg' },
      stage10Mid:    { enabled: true, src: 'assets/background/bg_stage10_mid.png' },
      stage10Ground: { enabled: true, src: 'assets/background/bg_stage10_ground.png' },
      enemies: {
        mouse:  { enabled: false, src: 'assets/enemy_mouse.png',  frameWidth: 24, frameHeight: 24, frames: { walk0: 0, walk1: 1, hurt: 2 } },
        dog:    { enabled: false, src: 'assets/enemy_dog.png',    frameWidth: 32, frameHeight: 32, frames: { walk0: 0, walk1: 1, dash: 2 } },
        tanuki: { enabled: false, src: 'assets/enemy_tanuki.png', frameWidth: 32, frameHeight: 32, frames: { walk0: 0, walk1: 1, curl: 2 } },
        wolf:   { enabled: false, src: 'assets/enemy_wolf.png',   frameWidth: 32, frameHeight: 32, frames: { walk0: 0, walk1: 1, jump: 2 } },
        boar:   { enabled: false, src: 'assets/enemy_boar.png',   frameWidth: 36, frameHeight: 32, frames: { walk0: 0, walk1: 1, charge: 2 } },
        bear:   { enabled: false, src: 'assets/enemy_bear.png',   frameWidth: 48, frameHeight: 48, frames: { walk0: 0, walk1: 1, stomp: 2 } },
        pigeon: { enabled: false, src: 'assets/enemy_pigeon.png', frameWidth: 24, frameHeight: 24, frames: { fly0: 0, fly1: 1 } },
        crow:   { enabled: false, src: 'assets/enemy_crow.png',   frameWidth: 28, frameHeight: 28, frames: { fly0: 0, fly1: 1, dive: 2 } },
      },
      tiles: {
        enabled: false,
        src: 'assets/tiles.png',
        tileWidth: 16,
        tileHeight: 16,
        map: {
          groundTop: [0, 0],
          groundBody: [1, 0],
          platform: [2, 0],
          brick: [3, 0],
        },
      },
      bg: {
        enabled: false,
        src: 'assets/bg.png',
      },
    },
  };

  /* =====================================================================
     QUIZ_DATA: 自動4択クイズ用 マスターデータ（後から追加・編集可能）
     - 算数・数学: ステージ帯に応じて完全自動生成
     - 社会 / 漢字 / 一般常識: 下記のペアデータから4択を自動生成
     ===================================================================== */
  const QUIZ_DATA = {
    // 社会：都道府県と県庁所在地（24組）
    social: [
      ['北海道', '札幌市'], ['青森県', '青森市'], ['岩手県', '盛岡市'], ['宮城県', '仙台市'],
      ['秋田県', '秋田市'], ['山形県', '山形市'], ['福島県', '福島市'], ['茨城県', '水戸市'],
      ['栃木県', '宇都宮市'], ['群馬県', '前橋市'], ['埼玉県', 'さいたま市'], ['千葉県', '千葉市'],
      ['東京都', '新宿区'], ['神奈川県', '横浜市'], ['新潟県', '新潟市'], ['石川県', '金沢市'],
      ['長野県', '長野市'], ['静岡県', '静岡市'], ['愛知県', '名古屋市'], ['京都府', '京都市'],
      ['大阪府', '大阪市'], ['兵庫県', '神戸市'], ['広島県', '広島市'], ['福岡県', '福岡市'],
    ],

    // 漢字：小学生レベルの漢字と読み方（26組）
    kanji: [
      ['太陽', 'たいよう'], ['地球', 'ちきゅう'], ['季節', 'きせつ'], ['図書館', 'としょかん'],
      ['親切', 'しんせつ'], ['出発', 'しゅっぱつ'], ['到着', 'とうちゃく'], ['努力', 'どりょく'],
      ['冒険', 'ぼうけん'], ['勇気', 'ゆうき'], ['希望', 'きぼう'], ['約束', 'やくそく'],
      ['準備', 'じゅんび'], ['音楽', 'おんがく'], ['運動', 'うんどう'], ['天気', 'てんき'],
      ['植物', 'しょくぶつ'], ['動物', 'どうぶつ'], ['森林', 'しんりん'], ['星空', 'ほしぞら'],
      ['山頂', 'さんちょう'], ['川辺', 'かわべ'], ['電車', 'でんしゃ'], ['旅行', 'りょこう'],
      ['歴史', 'れきし'], ['科学', 'かがく'],
    ],

    // 一般常識：動物・自然・ことわざ・英語の単語（24組・サブグループ別に自然な4択を生成）
    general: [
      // 英語の単語（8組）
      { group: 'english', q: '英語の「apple」の意味は？', a: 'りんご' },
      { group: 'english', q: '英語の「orange」の意味は？', a: 'みかん' },
      { group: 'english', q: '英語の「river」の意味は？', a: 'かわ（川）' },
      { group: 'english', q: '英語の「mountain」の意味は？', a: 'やま（山）' },
      { group: 'english', q: '英語の「forest」の意味は？', a: 'もり（森）' },
      { group: 'english', q: '英語の「star」の意味は？', a: 'ほし（星）' },
      { group: 'english', q: '英語の「moon」の意味は？', a: 'つき（月）' },
      { group: 'english', q: '英語の「train」の意味は？', a: 'でんしゃ（電車）' },

      // 動物（6組）
      { group: 'animal', q: '一番大きな陸上動物は？', a: 'ゾウ' },
      { group: 'animal', q: '首がとても長い動物は？', a: 'キリン' },
      { group: 'animal', q: '一番速く走る陸上動物は？', a: 'チーター' },
      { group: 'animal', q: '空を飛べる哺乳類は？', a: 'コウモリ' },
      { group: 'animal', q: '南極に住んでいる飛べない鳥は？', a: 'ペンギン' },
      { group: 'animal', q: '白黒模様で笹を食べる動物は？', a: 'パンダ' },

      // 自然・理科（5組）
      { group: 'nature', q: '水の沸点（1気圧）は？', a: '100℃' },
      { group: 'nature', q: '水が氷になる温度は？', a: '0℃' },
      { group: 'nature', q: '太陽が昇ってくる方角は？', a: '東' },
      { group: 'nature', q: '太陽が沈む方角は？', a: '西' },
      { group: 'nature', q: '1年が366日ある年は？', a: 'うるう年' },

      // ことわざ（5組）
      { group: 'proverb', q: '「猿も木から〇〇」に入る言葉は？', a: '落ちる' },
      { group: 'proverb', q: '「犬も歩けば〇〇に当たる」は？', a: '棒' },
      { group: 'proverb', q: '「ちりも積もれば〇〇となる」は？', a: '山' },
      { group: 'proverb', q: '「早起きは〇〇の徳」に入るのは？', a: '三文' },
      { group: 'proverb', q: '「継続は〇〇なり」に入る言葉は？', a: '力' },
    ],
  };

  /* =====================================================================
     ENGLISH_WORDS: 英語クイズ用 英単語マスターデータ（36語・level 1〜3）
     ステージ1〜3 → level 1 / ステージ4〜6 → level 2 / ステージ7〜9 → level 3
     ===================================================================== */
  const ENGLISH_WORDS = [
    // level 1（ステージ1〜3：超基礎・身近な単語 12語）
    { en: 'apple',  ja: 'りんご',   level: 1 },
    { en: 'orange', ja: 'みかん',   level: 1 },
    { en: 'banana', ja: 'バナナ',   level: 1 },
    { en: 'dog',    ja: 'いぬ',     level: 1 },
    { en: 'cat',    ja: 'ねこ',     level: 1 },
    { en: 'bird',   ja: 'とり',     level: 1 },
    { en: 'fish',   ja: 'さかな',   level: 1 },
    { en: 'sun',    ja: 'たいよう', level: 1 },
    { en: 'moon',   ja: 'つき',     level: 1 },
    { en: 'star',   ja: 'ほし',     level: 1 },
    { en: 'bus',    ja: 'バス',     level: 1 },
    { en: 'train',  ja: 'でんしゃ', level: 1 },

    // level 2（ステージ4〜6：自然・動物・学校・食べ物 12語）
    { en: 'flower', ja: 'はな',     level: 2 },
    { en: 'tree',   ja: 'き',       level: 2 },
    { en: 'forest', ja: 'もり',     level: 2 },
    { en: 'river',  ja: 'かわ',     level: 2 },
    { en: 'wolf',   ja: 'おおかみ', level: 2 },
    { en: 'bear',   ja: 'くま',     level: 2 },
    { en: 'bread',  ja: 'パン',     level: 2 },
    { en: 'milk',   ja: 'ぎゅうにゅう', level: 2 },
    { en: 'school', ja: 'がっこう', level: 2 },
    { en: 'friend', ja: 'ともだち', level: 2 },
    { en: 'run',    ja: 'はしる',   level: 2 },
    { en: 'jump',   ja: 'とぶ',     level: 2 },

    // level 3（ステージ7〜9：少し長い単語・動詞・自然 12語）
    { en: 'mountain',  ja: 'やま',         level: 3 },
    { en: 'bridge',    ja: 'はし',         level: 3 },
    { en: 'cloud',     ja: 'くも',         level: 3 },
    { en: 'wind',      ja: 'かぜ',         level: 3 },
    { en: 'adventure', ja: 'ぼうけん',     level: 3 },
    { en: 'courage',   ja: 'ゆうき',       level: 3 },
    { en: 'treasure',  ja: 'たからもの',   level: 3 },
    { en: 'morning',   ja: 'あさ',         level: 3 },
    { en: 'evening',   ja: 'ゆうがた',     level: 3 },
    { en: 'listen',    ja: 'きく',         level: 3 },
    { en: 'speak',     ja: 'はなす',       level: 3 },
    { en: 'challenge', ja: 'ちょうせん',   level: 3 },
  ];

  /* クイズ自動生成ヘルパー（重複なし・シャッフル済み） */
  const QuizGen = {
    randInt(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },

    // 1. 算数・数学（ステージ1〜3 / 4〜6 / 7〜9で段階的に自動生成）
    makeMath(stageId) {
      let question = '';
      let ans = 0;

      if (stageId <= 3) {
        // ステージ1〜3：足し算・引き算（1〜2桁）
        if (Math.random() < 0.5) {
          const a = this.randInt(4, 38);
          const b = this.randInt(3, 29);
          ans = a + b;
          question = `${a} + ${b} = ?`;
        } else {
          const a = this.randInt(15, 59);
          const b = this.randInt(3, Math.min(28, a - 1));
          ans = a - b;
          question = `${a} - ${b} = ?`;
        }
      } else if (stageId <= 6) {
        // ステージ4〜6：掛け算・割り算（九九レベル〜少し応用）
        if (Math.random() < 0.55) {
          const a = this.randInt(3, 12);
          const b = this.randInt(2, 9);
          ans = a * b;
          question = `${a} × ${b} = ?`;
        } else {
          const b = this.randInt(2, 9);
          const q = this.randInt(2, 12);
          const a = b * q;
          ans = q;
          question = `${a} ÷ ${b} = ?`;
        }
      } else {
        // ステージ7〜9：2ステップ計算・少し大きめの数
        const roll = Math.random();
        if (roll < 0.45) {
          const a = this.randInt(3, 9);
          const b = this.randInt(3, 9);
          const c = this.randInt(4, 25);
          ans = a * b + c;
          question = `${a} × ${b} + ${c} = ?`;
        } else if (roll < 0.8) {
          const a = this.randInt(4, 9);
          const b = this.randInt(4, 9);
          const c = this.randInt(2, Math.min(18, a * b - 1));
          ans = a * b - c;
          question = `${a} × ${b} - ${c} = ?`;
        } else {
          const a = this.randInt(28, 79);
          const b = this.randInt(16, 48);
          ans = a + b;
          question = `${a} + ${b} = ?`;
        }
      }

      // ダミー選択肢：正解の近くに ±1 / ±2 / ±10 などを混ぜて重複排除
      const deltas = this.shuffle([-10, -2, -1, 1, 2, 10, -3, 3]);
      const choiceSet = new Set([ans]);
      for (const d of deltas) {
        if (choiceSet.size >= 4) break;
        const cand = ans + d;
        if (cand >= 0 && !choiceSet.has(cand)) choiceSet.add(cand);
      }
      // 万が一4未満なら安全補充
      let pad = 4;
      while (choiceSet.size < 4) {
        if (!choiceSet.has(ans + pad)) choiceSet.add(ans + pad);
        pad += 1;
      }
      const choices = this.shuffle(Array.from(choiceSet).map(String));
      return {
        key: `math:${question}`,
        category: '算数・数学',
        question,
        choices,
        answer: choices.indexOf(String(ans)),
      };
    },

    // 2. 社会（都道府県 ⇄ 県庁所在地）
    makeSocial() {
      const pool = QUIZ_DATA.social;
      const idx = this.randInt(0, pool.length - 1);
      const [pref, cap] = pool[idx];
      const reverse = Math.random() < 0.45;
      const correct = reverse ? pref : cap;
      const question = reverse
        ? `県庁所在地が「${cap}」なのは？`
        : `${pref}の県庁所在地は？`;

      const distractors = this.shuffle(
        pool.filter((_, i) => i !== idx).map((pair) => (reverse ? pair[0] : pair[1]))
      ).filter((v) => v !== correct).slice(0, 3);

      const choices = this.shuffle([correct, ...distractors]);
      return {
        key: `social:${idx}:${reverse ? 'r' : 'f'}`,
        category: '社会',
        question,
        choices,
        answer: choices.indexOf(correct),
      };
    },

    // 3. 漢字（読み方4択）
    makeKanji() {
      const pool = QUIZ_DATA.kanji;
      const idx = this.randInt(0, pool.length - 1);
      const [word, reading] = pool[idx];
      const distractors = this.shuffle(
        pool.filter((_, i) => i !== idx).map((pair) => pair[1])
      ).filter((v) => v !== reading).slice(0, 3);

      const choices = this.shuffle([reading, ...distractors]);
      return {
        key: `kanji:${word}`,
        category: '漢字',
        question: `「${word}」の読み方は？`,
        choices,
        answer: choices.indexOf(reading),
      };
    },

    // 4. 一般常識（同サブグループから自然な3件を抽出）
    makeGeneral() {
      const pool = QUIZ_DATA.general;
      const idx = this.randInt(0, pool.length - 1);
      const item = pool[idx];
      const sameGroup = pool.filter((it, i) => i !== idx && it.group === item.group).map((it) => it.a);
      const otherGroup = pool.filter((it, i) => i !== idx && it.group !== item.group).map((it) => it.a);
      const distractors = [...this.shuffle(sameGroup), ...this.shuffle(otherGroup)]
        .filter((v, i, arr) => v !== item.a && arr.indexOf(v) === i)
        .slice(0, 3);

      const choices = this.shuffle([item.a, ...distractors]);
      return {
        key: `general:${item.q}`,
        category: '一般常識',
        question: item.q,
        choices,
        answer: choices.indexOf(item.a),
      };
    },

    // 5. 英語（ステージ進行に合わせて level 1→2→3、英→日 / 日→英をランダム出題）
    makeEnglish(stageId) {
      const targetLevel = stageId <= 3 ? 1 : (stageId <= 6 ? 2 : 3);
      const sameLevel = ENGLISH_WORDS.filter((w) => w.level === targetLevel);
      const pool = sameLevel.length >= 4 ? sameLevel : ENGLISH_WORDS;
      const idx = this.randInt(0, pool.length - 1);
      const target = pool[idx];
      const enToJa = Math.random() < 0.5;

      const question = enToJa
        ? `英単語「${target.en}」の意味は？`
        : `「${target.ja}」を英語で言うと？`;
      const correct = enToJa ? target.ja : target.en;
      const distractors = this.shuffle(
        pool.filter((_, i) => i !== idx).map((w) => (enToJa ? w.ja : w.en))
      ).filter((v) => v !== correct).slice(0, 3);

      const choices = this.shuffle([correct, ...distractors]);
      return {
        key: `en:${target.en}:${enToJa ? 'e2j' : 'j2e'}`,
        category: '英語',
        question,
        choices,
        answer: choices.indexOf(correct),
        speakText: target.en,
      };
    },

    // バトル用：5ジャンル（算数・社会・漢字・一般常識・英語）から重複なしで count 問生成
    generateSet(count = 5, stageId = 1) {
      const makers = [
        () => this.makeMath(stageId),
        () => this.makeSocial(),
        () => this.makeKanji(),
        () => this.makeGeneral(),
        () => this.makeEnglish(stageId),
      ];
      const plan = [0, 1, 2, 3, 4];
      while (plan.length < count) {
        plan.push(this.randInt(0, makers.length - 1));
      }
      const order = this.shuffle(plan).slice(0, count);

      const usedKeys = new Set();
      const questions = [];
      for (const mIdx of order) {
        let q = makers[mIdx]();
        let tries = 0;
        while (usedKeys.has(q.key) && tries < 25) {
          q = makers[mIdx]();
          tries += 1;
        }
        usedKeys.add(q.key);
        questions.push(q);
      }
      return questions;
    },
  };

  /* =====================================================================
     全9ステージ定義（データ駆動 STAGES 配列）
     ===================================================================== */
  const coinLine = (x, y, count, step = 20) => {
    const out = [];
    for (let i = 0; i < count; i++) out.push([x + i * step, y]);
    return out;
  };

  const STAGES = [
    // 1. 街からバス停（約3分・ギミック全部盛り: 5200px）
    {
      id: 1,
      name: '街からバス停',
      theme: 'town',
      width: 5200,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 2180, y: 170 },
      goal: { x: 5060, y: 170, w: 28, h: 54 },
      solids: [
        // 序盤（0..1180）
        { x: 0, y: 224, w: 1180, h: 46, kind: 'ground' },
        { x: 210, y: 182, w: 88, h: 12, kind: 'platform' },
        { x: 316, y: 142, w: 84, h: 12, kind: 'platform' },
        { x: 760, y: 158, w: 100, h: 12, kind: 'platform' },
        { x: 900, y: 118, w: 92, h: 12, kind: 'platform' },

        // ロック戦闘①（1200..1680）
        { x: 1180, y: 224, w: 540, h: 46, kind: 'ground' },
        { x: 1320, y: 168, w: 84, h: 12, kind: 'platform' },
        { x: 1480, y: 168, w: 84, h: 12, kind: 'platform' },

        // 中盤：上下2ルート（落ちても安全な地上床 1720..2920）
        { x: 1720, y: 224, w: 1200, h: 46, kind: 'ground' },
        // 上ルート（高台・報酬多め＋スイッチあり）
        { x: 1840, y: 154, w: 120, h: 12, kind: 'platform' },
        { x: 2000, y: 118, w: 130, h: 12, kind: 'platform' },
        { x: 2170, y: 118, w: 120, h: 12, kind: 'platform' },
        { x: 2330, y: 146, w: 140, h: 12, kind: 'platform' },
        { x: 2510, y: 114, w: 120, h: 12, kind: 'platform' }, // スイッチ高台

        // ロック戦闘②（2920..3460）
        { x: 2920, y: 224, w: 560, h: 46, kind: 'ground' },
        { x: 3060, y: 174, w: 92, h: 12, kind: 'platform' },
        { x: 3250, y: 174, w: 92, h: 12, kind: 'platform' },

        // 終盤：無敵爽快ダッシュ区間（3480..5200）
        { x: 3480, y: 224, w: 1720, h: 46, kind: 'ground' },
        { x: 3680, y: 176, w: 96, h: 12, kind: 'platform' },
        { x: 4040, y: 172, w: 100, h: 12, kind: 'platform' },
        { x: 4280, y: 180, w: 80, h: 12, kind: 'platform' }, // 踏み台足場
        { x: 4380, y: 140, w: 96, h: 12, kind: 'platform' },
        { x: 4680, y: 174, w: 96, h: 12, kind: 'platform' },
      ],
      coins: [
        ...coinLine(140, 196, 4),
        ...coinLine(226, 158, 3, 22),
        ...coinLine(332, 118, 3, 22),
        ...coinLine(776, 134, 4),
        ...coinLine(916, 94, 3, 22),
        // 上ルート大量コイン
        ...coinLine(1860, 130, 4, 24),
        ...coinLine(2020, 94, 4, 24),
        ...coinLine(2186, 94, 4, 24),
        ...coinLine(2350, 122, 4, 24),
        // 終盤ダッシュコイン
        ...coinLine(3700, 144, 4),
        ...coinLine(4060, 132, 4),
        ...coinLine(4400, 116, 4),
        ...coinLine(4700, 140, 4),
      ],
      items: [
        { kind: 'weaponA', x: 356, y: 124 },
        { kind: 'heal', x: 946, y: 100 },
        { kind: 'weaponB', x: 1898, y: 136 },      // 上ルート報酬
        { kind: 'invincible', x: 2230, y: 100 },   // 上ルート報酬
        { kind: 'oneup', x: 2400, y: 128 },        // 上ルート報酬
        { kind: 'heal', x: 2820, y: 204 },         // ロック②前の回復
        { kind: 'invincible', x: 3610, y: 200 },   // 終盤の爽快変身アイテム！
        { kind: 'weaponB', x: 4090, y: 138 },
        { kind: 'invincible', x: 4428, y: 122 },   // 追加変身
        { kind: 'heal', x: 4728, y: 146 },
      ],
      enemies: [
        // 序盤
        ['mouse', 310, 224, 180, 460, 0.2],
        ['pigeon', 500, 148, 360, 620, 0.8],
        ['dog', 980, 224, 820, 1140, 0.5],
        // 中盤（下ルート＆上ルート）
        ['mouse', 1940, 224, 1780, 2140, 0.4],
        ['pigeon', 2080, 96, 1960, 2240, 1.3],
        ['dog', 2380, 224, 2240, 2560, 0.9],
        ['tanuki', 2560, 224, 2400, 2650, 1.7],
        // 終盤（変身で爽快に吹き飛ばせる敵の群れ）
        ['mouse', 3820, 224, 3680, 3980, 0.2],
        ['dog', 3960, 224, 3800, 4120, 0.9],
        ['mouse', 4180, 224, 4050, 4340, 1.4],
        ['tanuki', 4320, 224, 4180, 4480, 0.6],
        ['dog', 4520, 224, 4380, 4680, 1.1],
        ['boar', 4740, 224, 4560, 4880, 0.3],
        ['pigeon', 4460, 140, 4280, 4660, 1.8],
      ],
      props: [
        { kind: 'streetlight', x: 180, y: 224 },
        { kind: 'streetlight', x: 740, y: 224 },
        { kind: 'busstop', x: 1090, y: 224 },
        { kind: 'streetlight', x: 1820, y: 224 },
        { kind: 'busstop', x: 2680, y: 224 },
        { kind: 'streetlight', x: 3560, y: 224 },
        { kind: 'streetlight', x: 4240, y: 224 },
        { kind: 'busstop', x: 5020, y: 224 },
      ],
      // ギミック①：強制ロック戦闘エリア（ウェーブ制）
      arenas: [
        {
          id: 'lock1',
          triggerX: 1320,
          leftX: 1200,
          rightX: 1680,
          label: 'LOCK BATTLE 1',
          waves: [
            [
              ['mouse', 1260, 224, 1210, 1660, 0.2],
              ['mouse', 1580, 224, 1210, 1660, 0.8],
              ['pigeon', 1540, 132, 1220, 1660, 1.2],
            ],
            [
              ['dog', 1260, 224, 1210, 1660, 0.4],
              ['dog', 1590, 224, 1210, 1660, 1.1],
              ['mouse', 1420, 224, 1210, 1660, 1.6],
            ],
          ],
        },
        {
          id: 'lock2',
          triggerX: 3060,
          leftX: 2940,
          rightX: 3420,
          label: 'LOCK BATTLE 2',
          waves: [
            [
              ['dog', 3010, 224, 2950, 3400, 0.2],
              ['dog', 3320, 224, 2950, 3400, 0.9],
              ['pigeon', 3180, 126, 2960, 3400, 1.5],
            ],
            [
              ['tanuki', 3030, 224, 2950, 3400, 0.5],
              ['tanuki', 3310, 224, 2950, 3400, 1.2],
              ['crow', 3200, 74, 2960, 3400, 0.3],
            ],
            [
              ['bear', 3280, 224, 2960, 3400, 0.0],
              ['mouse', 3010, 224, 2950, 3400, 0.7],
              ['mouse', 3340, 224, 2950, 3400, 1.4],
            ],
          ],
        },
      ],
      // ギミック②：ジャンプ台（スプリング）
      springs: [
        { x: 690, y: 212, power: -485 },   // 序盤の操作慣れスプリング
        { x: 1775, y: 212, power: -495 },  // 中盤：上ルートへの入口
        { x: 2450, y: 212, power: -495 },  // スイッチ高台への近道スプリング
        { x: 4325, y: 212, power: -475 },  // 終盤高台への補助スプリング
      ],
      // ギミック③：スイッチとシャッター扉（同じ色・linkIdで紐付け）
      switches: [
        { id: 'sw_red', x: 2560, y: 102, color: '#ff4d6d', label: 'A' },
      ],
      shutters: [
        { id: 'sh_red', linkId: 'sw_red', x: 2740, y: 112, w: 22, h: 112, color: '#ff4d6d' },
      ],
      // ギミック④：壊せる壁・バリケード（通常は数回攻撃、変身中は一撃粉砕＋ボーナス）
      breakables: [
        { x: 580, y: 174, w: 24, h: 50, hp: 3, drop: 'heal' },
        { x: 2040, y: 174, w: 24, h: 50, hp: 3, drop: 'oneup' },
        // 終盤の変身爽快粉砕ゾーン！
        { x: 3780, y: 168, w: 26, h: 56, hp: 3, drop: 'coin' },
        { x: 4160, y: 168, w: 26, h: 56, hp: 3, drop: 'heal' },
        { x: 4580, y: 168, w: 26, h: 56, hp: 3, drop: 'oneup' },
      ],
    },

    // 2. バス内から駅内（室内・窓の外が流れる・駅ホーム）：ネズミ、鳩
    {
      id: 2,
      name: 'バス内から駅内',
      theme: 'bus_station',
      width: 2280,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 1140, y: 170 },
      goal: { x: 2168, y: 170, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 460, h: 46, kind: 'ground' },
        { x: 190, y: 180, w: 72, h: 12, kind: 'platform' },
        { x: 310, y: 156, w: 80, h: 12, kind: 'platform' },
        { x: 524, y: 224, w: 340, h: 46, kind: 'ground' },
        { x: 600, y: 176, w: 88, h: 12, kind: 'platform' },
        { x: 740, y: 148, w: 80, h: 12, kind: 'platform' },
        { x: 928, y: 224, w: 440, h: 46, kind: 'ground' },
        { x: 1040, y: 172, w: 72, h: 12, kind: 'platform' },
        { x: 1210, y: 172, w: 96, h: 12, kind: 'platform' },
        { x: 1432, y: 224, w: 360, h: 46, kind: 'ground' },
        { x: 1530, y: 164, w: 80, h: 12, kind: 'platform' },
        { x: 1660, y: 136, w: 80, h: 12, kind: 'platform' },
        { x: 1860, y: 224, w: 420, h: 46, kind: 'ground' },
      ],
      coins: [
        ...coinLine(140, 198, 4),
        ...coinLine(326, 132, 3, 22),
        ...coinLine(476, 184, 3),
        ...coinLine(616, 152, 4),
        ...coinLine(1224, 148, 4),
        ...coinLine(1544, 140, 3, 22),
        ...coinLine(1676, 112, 3, 22),
        ...coinLine(1960, 196, 5),
      ],
      items: [
        { kind: 'weaponA', x: 350, y: 138 },
        { kind: 'oneup', x: 780, y: 130 },
        { kind: 'heal', x: 1258, y: 154 },
        { kind: 'weaponB', x: 1700, y: 118 },
      ],
      enemies: [
        ['mouse', 260, 224, 130, 440, 0.3],
        ['pigeon', 390, 132, 260, 520, 1.1],
        ['mouse', 690, 224, 540, 845, 0.8],
        ['pigeon', 980, 138, 840, 1160, 1.9],
        ['mouse', 1240, 224, 1080, 1350, 0.4],
        ['mouse', 1580, 224, 1445, 1775, 1.5],
        ['pigeon', 1760, 146, 1600, 1920, 0.2],
        ['mouse', 2000, 224, 1875, 2120, 2.0],
      ],
      props: [
        { kind: 'stationsign', x: 1140, y: 224 },
        { kind: 'stationsign', x: 2040, y: 224 },
      ],
    },

    // 3. 電車の中（車内・座席足場・揺れる背景）：ネズミ（多め）、カラス（窓際）
    {
      id: 3,
      name: '電車の中',
      theme: 'train',
      width: 2360,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 1180, y: 170 },
      goal: { x: 2248, y: 170, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 2360, h: 46, kind: 'ground' }, // 連結した車内床
        { x: 180, y: 180, w: 88, h: 12, kind: 'platform' },
        { x: 340, y: 180, w: 88, h: 12, kind: 'platform' },
        { x: 520, y: 148, w: 96, h: 12, kind: 'platform' },
        { x: 720, y: 180, w: 88, h: 12, kind: 'platform' },
        { x: 900, y: 152, w: 96, h: 12, kind: 'platform' },
        { x: 1120, y: 180, w: 120, h: 12, kind: 'platform' },
        { x: 1360, y: 180, w: 88, h: 12, kind: 'platform' },
        { x: 1520, y: 144, w: 96, h: 12, kind: 'platform' },
        { x: 1720, y: 180, w: 88, h: 12, kind: 'platform' },
        { x: 1920, y: 148, w: 96, h: 12, kind: 'platform' },
      ],
      coins: [
        ...coinLine(196, 156, 3, 24),
        ...coinLine(356, 156, 3, 24),
        ...coinLine(536, 124, 4),
        ...coinLine(736, 156, 3, 24),
        ...coinLine(916, 128, 4),
        ...coinLine(1376, 156, 3, 24),
        ...coinLine(1536, 120, 4),
        ...coinLine(1936, 124, 4),
      ],
      items: [
        { kind: 'weaponA', x: 224, y: 162 },
        { kind: 'weaponB', x: 568, y: 130 },
        { kind: 'invincible', x: 948, y: 134 },
        { kind: 'heal', x: 1568, y: 126 },
        { kind: 'oneup', x: 1968, y: 130 },
      ],
      enemies: [
        ['mouse', 260, 224, 150, 460, 0.1],
        ['mouse', 460, 224, 340, 650, 0.9],
        ['crow',  640, 74,  520, 820, 0.4],
        ['mouse', 820, 224, 680, 1020, 1.4],
        ['mouse', 1020, 224, 860, 1180, 0.5],
        ['crow',  1320, 76,  1180, 1500, 1.2],
        ['mouse', 1480, 224, 1300, 1680, 1.8],
        ['mouse', 1760, 224, 1600, 1980, 0.3],
        ['crow',  1900, 72,  1760, 2120, 2.1],
        ['mouse', 2060, 224, 1880, 2200, 1.1],
      ],
      props: [
        { kind: 'seat', x: 180, y: 224 },
        { kind: 'seat', x: 720, y: 224 },
        { kind: 'seat', x: 1360, y: 224 },
        { kind: 'seat', x: 1720, y: 224 },
      ],
    },

    // 4. 草原（青空・緑の丘）：犬、タヌキ、鳩、カラス
    {
      id: 4,
      name: '草原',
      theme: 'meadow',
      width: 2400,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 1200, y: 154 },
      goal: { x: 2288, y: 154, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 500, h: 46, kind: 'ground' },
        { x: 260, y: 174, w: 88, h: 12, kind: 'platform' },
        { x: 576, y: 224, w: 360, h: 46, kind: 'ground' },
        { x: 660, y: 168, w: 96, h: 12, kind: 'platform' },
        { x: 820, y: 138, w: 88, h: 12, kind: 'platform' },
        { x: 1004, y: 208, w: 420, h: 62, kind: 'ground' },
        { x: 1260, y: 154, w: 96, h: 12, kind: 'platform' },
        { x: 1492, y: 224, w: 360, h: 46, kind: 'ground' },
        { x: 1580, y: 168, w: 96, h: 12, kind: 'platform' },
        { x: 1920, y: 208, w: 480, h: 62, kind: 'ground' },
        { x: 2040, y: 152, w: 96, h: 12, kind: 'platform' },
      ],
      coins: [
        ...coinLine(150, 198, 4),
        ...coinLine(276, 148, 3, 24),
        ...coinLine(516, 184, 3),
        ...coinLine(676, 142, 4),
        ...coinLine(836, 114, 3, 24),
        ...coinLine(1276, 130, 4),
        ...coinLine(1596, 142, 4),
        ...coinLine(2056, 128, 4),
      ],
      items: [
        { kind: 'weaponA', x: 304, y: 156 },
        { kind: 'heal', x: 864, y: 120 },
        { kind: 'weaponB', x: 1308, y: 136 },
        { kind: 'invincible', x: 1628, y: 150 },
        { kind: 'oneup', x: 2088, y: 134 },
      ],
      enemies: [
        ['dog',    320, 224, 180, 480, 0.2],
        ['pigeon', 480, 138, 340, 620, 0.9],
        ['tanuki', 740, 224, 590, 910, 1.3],
        ['crow',   920, 74,  780, 1080, 0.5],
        ['dog',    1140, 208, 1020, 1400, 1.6],
        ['tanuki', 1640, 224, 1510, 1830, 0.8],
        ['pigeon', 1780, 142, 1620, 1940, 2.0],
        ['crow',   2080, 72,  1940, 2240, 1.1],
      ],
      props: [],
    },

    // 5. 田舎の街（昼〜夕方・民家・電柱）：犬、タヌキ、鳩、カラス
    {
      id: 5,
      name: '田舎の街',
      theme: 'countryside',
      width: 2440,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 1220, y: 170 },
      goal: { x: 2328, y: 154, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 540, h: 46, kind: 'ground' },
        { x: 220, y: 172, w: 96, h: 12, kind: 'platform' },
        { x: 380, y: 144, w: 80, h: 12, kind: 'platform' },
        { x: 616, y: 224, w: 320, h: 46, kind: 'ground' },
        { x: 700, y: 168, w: 96, h: 12, kind: 'platform' },
        { x: 1004, y: 224, w: 460, h: 46, kind: 'ground' },
        { x: 1120, y: 164, w: 88, h: 12, kind: 'platform' },
        { x: 1290, y: 140, w: 96, h: 12, kind: 'platform' },
        { x: 1532, y: 224, w: 360, h: 46, kind: 'ground' },
        { x: 1640, y: 168, w: 96, h: 12, kind: 'platform' },
        { x: 1960, y: 208, w: 480, h: 62, kind: 'ground' },
      ],
      coins: [
        ...coinLine(140, 196, 4),
        ...coinLine(396, 120, 3, 22),
        ...coinLine(556, 184, 3),
        ...coinLine(716, 144, 4),
        ...coinLine(1306, 116, 4),
        ...coinLine(1656, 144, 4),
        ...coinLine(2060, 180, 5),
      ],
      items: [
        { kind: 'weaponA', x: 268, y: 154 },
        { kind: 'weaponB', x: 748, y: 150 },
        { kind: 'heal', x: 1338, y: 122 },
        { kind: 'oneup', x: 1688, y: 150 },
      ],
      enemies: [
        ['dog',    320, 224, 180, 520, 0.3],
        ['pigeon', 480, 134, 320, 620, 1.0],
        ['tanuki', 760, 224, 630, 915, 0.7],
        ['crow',   940, 74,  800, 1100, 1.5],
        ['dog',    1180, 224, 1020, 1440, 0.2],
        ['tanuki', 1420, 224, 1260, 1450, 1.9],
        ['crow',   1660, 72,  1500, 1840, 0.8],
        ['dog',    2080, 208, 1975, 2260, 1.2],
      ],
      props: [
        { kind: 'house', x: 140, y: 224 },
        { kind: 'pole',  x: 340, y: 224 },
        { kind: 'house', x: 680, y: 224 },
        { kind: 'pole',  x: 1060, y: 224 },
        { kind: 'house', x: 1580, y: 224 },
        { kind: 'pole',  x: 1860, y: 224 },
      ],
    },

    // 6. 森（深緑・木漏れ日・段差多め）：タヌキ、オオカミ、イノシシ、カラス
    {
      id: 6,
      name: '深い森',
      theme: 'forest',
      width: 2480,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 1240, y: 138 },
      goal: { x: 2368, y: 138, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 420, h: 46, kind: 'ground' },
        { x: 240, y: 176, w: 80, h: 12, kind: 'platform' },
        { x: 460, y: 192, w: 220, h: 78, kind: 'ground' },
        { x: 720, y: 160, w: 200, h: 110, kind: 'brick' },
        { x: 780, y: 120, w: 88, h: 12, kind: 'platform' },
        { x: 990, y: 208, w: 200, h: 62, kind: 'ground' },
        { x: 1190, y: 192, w: 220, h: 78, kind: 'ground' },
        { x: 1470, y: 224, w: 320, h: 46, kind: 'ground' },
        { x: 1540, y: 164, w: 96, h: 12, kind: 'platform' },
        { x: 1680, y: 132, w: 88, h: 12, kind: 'platform' },
        { x: 1856, y: 192, w: 240, h: 78, kind: 'ground' },
        { x: 2140, y: 192, w: 340, h: 78, kind: 'ground' },
      ],
      coins: [
        ...coinLine(140, 196, 3),
        ...coinLine(254, 152, 3, 22),
        ...coinLine(500, 166, 4),
        ...coinLine(796, 96, 3, 24),
        ...coinLine(1556, 140, 4),
        ...coinLine(1696, 108, 3, 22),
        ...coinLine(1910, 166, 4),
      ],
      items: [
        { kind: 'weaponA', x: 280, y: 158 },
        { kind: 'heal', x: 824, y: 102 },
        { kind: 'weaponB', x: 1588, y: 146 },
        { kind: 'invincible', x: 1724, y: 114 },
        { kind: 'oneup', x: 1980, y: 166 },
      ],
      enemies: [
        ['tanuki', 280, 224, 160, 400, 0.3],
        ['wolf',   560, 192, 472, 668, 0.9],
        ['crow',   820, 68,  680, 980, 1.4],
        ['boar',   1080, 208, 1004, 1178, 0.5],
        ['tanuki', 1320, 192, 1204, 1398, 1.8],
        ['wolf',   1620, 224, 1484, 1775, 0.6],
        ['crow',   1840, 70,  1700, 2020, 2.0],
        ['boar',   1980, 192, 1870, 2082, 1.1],
      ],
      props: [],
    },

    // 7. 川辺（水辺・橋や岩の足場・水色背景）：タヌキ、オオカミ、カラス
    {
      id: 7,
      name: '川辺',
      theme: 'river',
      width: 2480,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 1200, y: 170 },
      goal: { x: 2368, y: 154, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 380, h: 46, kind: 'ground' },
        { x: 430, y: 196, w: 96, h: 12, kind: 'platform' }, // 橋
        { x: 570, y: 184, w: 120, h: 86, kind: 'brick' },   // 岩
        { x: 740, y: 196, w: 96, h: 12, kind: 'platform' },
        { x: 880, y: 224, w: 460, h: 46, kind: 'ground' },
        { x: 1020, y: 168, w: 88, h: 12, kind: 'platform' },
        { x: 1400, y: 192, w: 112, h: 12, kind: 'platform' },
        { x: 1560, y: 208, w: 280, h: 62, kind: 'ground' },
        { x: 1660, y: 154, w: 88, h: 12, kind: 'platform' },
        { x: 1896, y: 188, w: 96, h: 12, kind: 'platform' },
        { x: 2048, y: 208, w: 432, h: 62, kind: 'ground' },
      ],
      coins: [
        ...coinLine(140, 196, 4),
        ...coinLine(446, 170, 3, 24),
        ...coinLine(756, 170, 3, 24),
        ...coinLine(1036, 144, 3, 24),
        ...coinLine(1416, 166, 4),
        ...coinLine(1676, 130, 3, 24),
        ...coinLine(1912, 162, 3, 24),
      ],
      items: [
        { kind: 'weaponA', x: 478, y: 178 },
        { kind: 'heal', x: 1064, y: 150 },
        { kind: 'weaponB', x: 1456, y: 174 },
        { kind: 'invincible', x: 1704, y: 136 },
        { kind: 'oneup', x: 1944, y: 170 },
      ],
      enemies: [
        ['tanuki', 260, 224, 150, 365, 0.4],
        ['crow',   520, 72,  380, 680, 1.1],
        ['wolf',   1040, 224, 895, 1320, 0.7],
        ['crow',   1280, 70,  1120, 1460, 1.9],
        ['tanuki', 1660, 208, 1575, 1825, 0.3],
        ['wolf',   2140, 208, 2060, 2290, 1.4],
        ['crow',   2180, 72,  2020, 2340, 0.8],
      ],
      props: [],
    },

    // 8. 田舎の山奥（夕暮れ〜夜・急な崖・洞窟風）：オオカミ、イノシシ、熊、カラス
    {
      id: 8,
      name: '田舎の山奥',
      theme: 'mountain',
      width: 2560,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 1280, y: 122 },
      goal: { x: 2448, y: 122, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 400, h: 46, kind: 'ground' },
        { x: 230, y: 176, w: 80, h: 12, kind: 'platform' },
        { x: 450, y: 192, w: 260, h: 78, kind: 'brick' },
        { x: 760, y: 160, w: 240, h: 110, kind: 'brick' },
        { x: 1050, y: 192, w: 120, h: 12, kind: 'platform' },
        { x: 1210, y: 176, w: 300, h: 94, kind: 'ground' },
        { x: 1560, y: 208, w: 320, h: 62, kind: 'brick' },
        { x: 1640, y: 150, w: 96, h: 12, kind: 'platform' },
        { x: 1940, y: 176, w: 220, h: 94, kind: 'brick' },
        { x: 2210, y: 176, w: 350, h: 94, kind: 'ground' },
      ],
      coins: [
        ...coinLine(140, 196, 4),
        ...coinLine(500, 166, 4),
        ...coinLine(800, 134, 4),
        ...coinLine(1066, 166, 4),
        ...coinLine(1656, 126, 4),
        ...coinLine(1980, 150, 4),
      ],
      items: [
        { kind: 'weaponA', x: 270, y: 158 },
        { kind: 'heal', x: 880, y: 138 },
        { kind: 'weaponB', x: 1110, y: 174 },
        { kind: 'invincible', x: 1688, y: 132 },
        { kind: 'oneup', x: 2050, y: 152 },
        { kind: 'heal', x: 2260, y: 152 },
      ],
      enemies: [
        ['wolf', 280, 224, 150, 385, 0.3],
        ['boar', 580, 192, 464, 696, 1.0],
        ['crow', 720, 68,  580, 900, 1.6],
        ['wolf', 880, 160, 774, 986, 0.7],
        ['bear', 1390, 176, 1250, 1495, 1.2],
        ['boar', 1720, 208, 1575, 1865, 0.4],
        ['crow', 1900, 68,  1740, 2080, 2.1],
        ['bear', 2310, 176, 2224, 2420, 0.9],
      ],
      props: [],
    },

    // 9. 最終ステージ（夜の山頂・大きな月）：イノシシ、オオカミ、熊（ボス級の強化個体含む）
    {
      id: 9,
      name: '夜の山頂',
      theme: 'summit',
      width: 2640,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 1340, y: 154 },
      goal: { x: 2516, y: 154, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 460, h: 46, kind: 'ground' },
        { x: 210, y: 170, w: 96, h: 12, kind: 'platform' },
        { x: 520, y: 208, w: 340, h: 62, kind: 'brick' },
        { x: 640, y: 152, w: 96, h: 12, kind: 'platform' },
        { x: 920, y: 208, w: 340, h: 62, kind: 'ground' },
        { x: 1020, y: 148, w: 96, h: 12, kind: 'platform' },
        { x: 1310, y: 208, w: 360, h: 62, kind: 'ground' },
        { x: 1440, y: 152, w: 96, h: 12, kind: 'platform' },
        { x: 1730, y: 208, w: 910, h: 62, kind: 'ground' }, // ボスアリーナ（広め）
        { x: 1960, y: 156, w: 96, h: 12, kind: 'platform' },
        { x: 2220, y: 156, w: 96, h: 12, kind: 'platform' },
      ],
      coins: [
        ...coinLine(140, 196, 4),
        ...coinLine(656, 128, 4),
        ...coinLine(1036, 124, 4),
        ...coinLine(1456, 128, 4),
        ...coinLine(1976, 132, 4),
        ...coinLine(2236, 132, 4),
      ],
      items: [
        { kind: 'weaponA', x: 258, y: 152 },
        { kind: 'weaponB', x: 688, y: 134 },
        { kind: 'heal', x: 1068, y: 130 },
        { kind: 'oneup', x: 1488, y: 134 },
        { kind: 'heal', x: 1840, y: 184 },
        { kind: 'invincible', x: 2008, y: 138 },
      ],
      enemies: [
        ['boar', 310, 224, 170, 445, 0.3],
        ['wolf', 680, 208, 535, 845, 1.0],
        ['boar', 1080, 208, 935, 1245, 0.5],
        ['wolf', 1520, 208, 1350, 1655, 1.4],
        ['crow', 1840, 72,  1680, 2040, 0.8],
        // ボス級の強化熊（HP 10・大型・赤目＆金冠）
        ['bossBear', 2260, 208, 1900, 2460, 0.0],
      ],
      props: [],
    },

    // 10. 最終決戦：星降る頂（満天の星と大満月・最強ラスボス）
    {
      id: 10,
      name: '星降る頂',
      theme: 'summit',
      width: 2680,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 1360, y: 154 },
      goal: { x: 2560, y: 154, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 460, h: 46, kind: 'ground' },
        { x: 210, y: 178, w: 96, h: 12, kind: 'platform' },
        { x: 320, y: 138, w: 88, h: 12, kind: 'platform' },
        { x: 520, y: 208, w: 340, h: 62, kind: 'brick' },
        { x: 650, y: 164, w: 96, h: 12, kind: 'platform' },
        { x: 920, y: 208, w: 340, h: 62, kind: 'ground' },
        { x: 1030, y: 162, w: 96, h: 12, kind: 'platform' },
        { x: 1320, y: 208, w: 360, h: 62, kind: 'ground' },
        { x: 1450, y: 162, w: 96, h: 12, kind: 'platform' },
        { x: 1740, y: 208, w: 940, h: 62, kind: 'ground' },
        { x: 1960, y: 160, w: 96, h: 12, kind: 'platform' },
        { x: 2220, y: 160, w: 96, h: 12, kind: 'platform' },
      ],
      coins: [
        ...coinLine(140, 196, 4),
        ...coinLine(336, 114, 3, 22),
        ...coinLine(666, 140, 4),
        ...coinLine(1046, 138, 4),
        ...coinLine(1466, 138, 4),
        ...coinLine(1976, 136, 4),
        ...coinLine(2236, 136, 4),
      ],
      items: [
        { kind: 'weaponA', x: 258, y: 160 },
        { kind: 'weaponB', x: 364, y: 120 },
        { kind: 'invincible', x: 698, y: 146 },
        { kind: 'heal', x: 1078, y: 144 },
        { kind: 'oneup', x: 1498, y: 144 },
        { kind: 'invincible', x: 2008, y: 142 },
        { kind: 'heal', x: 2268, y: 142 },
      ],
      enemies: [
        ['wolf', 310, 224, 170, 445, 0.2],
        ['boar', 680, 208, 535, 845, 0.9],
        ['crow', 940, 68,  780, 1120, 1.5],
        ['bear', 1120, 208, 950, 1245, 0.5],
        ['wolf', 1520, 208, 1350, 1655, 1.2],
        ['boar', 1880, 208, 1755, 2040, 0.7],
        ['bossBear', 2280, 208, 1920, 2480, 0.0],
      ],
      props: [],
    },
  ];

  /* =====================================================================
     画像ローダー（enabled: true のものだけ非同期読込・失敗時もフォールバック）
     ===================================================================== */
  const Assets = {
    images: {},
    ready: {},
    enemyImages: {},
    enemyReady: {},

    loadAll() {
      for (const [key, cfg] of Object.entries(CONFIG.ASSETS)) {
        if (key === 'enemies') {
          for (const [ekey, ecfg] of Object.entries(cfg)) {
            this._loadSingle(ecfg, (img, ok) => {
              this.enemyImages[ekey] = img;
              this.enemyReady[ekey] = ok;
            });
          }
          continue;
        }
        this._loadSingle(cfg, (img, ok) => {
          this.images[key] = img;
          this.ready[key] = ok;
        });
      }
    },

    _loadSingle(cfg, done) {
      done(null, false);
      if (!cfg || !cfg.enabled || !cfg.src) return;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => done(img, true);
      img.onerror = () => done(null, false);
      img.src = cfg.src;
    },

    has(key) {
      return Boolean(this.ready[key] && this.images[key]);
    },

    hasEnemy(kind) {
      const key = kind === 'bossBear' ? 'bear' : kind;
      return Boolean(this.enemyReady[key] && this.enemyImages[key]);
    },
  };

  /* =====================================================================
     簡易 Web Audio API サウンド ＋ 無敵BGMループ
     ===================================================================== */
  const AudioFX = {
    ctx: null,
    enabled: true,
    unlocked: false,
    invMusicAccum: 0,
    invStep: 0,

    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        const buf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch (_) {}
    },

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.unlock();
        this.play('coin');
      } else {
        this.stopSpeech();
      }
      return this.enabled;
    },

    // Web Speech API による英単語読み上げ（非対応・音OFF時は安全にスキップ）
    speakEnglish(text) {
      if (!this.enabled || !text) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(String(text));
        utter.lang = 'en-US';
        utter.rate = 0.92;
        utter.pitch = 1.0;
        window.speechSynthesis.speak(utter);
      } catch (_) {
        // 非対応環境ではエラーを出さずスキップ
      }
    },

    stopSpeech() {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try { window.speechSynthesis.cancel(); } catch (_) {}
    },

    tone(freqStart, freqEnd, duration, type = 'square', volume = 0.075, delay = 0) {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.015);
    },

    updateInvincibleBGM(dt, active) {
      if (!active || !this.enabled) {
        this.invMusicAccum = 0;
        this.invStep = 0;
        return;
      }
      const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 880.0];
      const bass   = [261.63, 261.63, 329.63, 329.63, 293.66, 293.66, 392.00, 392.00];
      this.invMusicAccum += dt;
      if (this.invMusicAccum >= 0.115) {
        this.invMusicAccum -= 0.115;
        const i = this.invStep % melody.length;
        this.tone(melody[i], melody[i], 0.085, 'square', 0.032);
        this.tone(bass[i], bass[i], 0.095, 'triangle', 0.04);
        this.invStep += 1;
      }
    },

    play(name) {
      switch (name) {
        case 'select': this.tone(620, 740, 0.055, 'square', 0.055); break;
        case 'start':
          this.tone(523.25, 523.25, 0.07, 'square', 0.07, 0);
          this.tone(659.25, 659.25, 0.07, 'square', 0.07, 0.07);
          this.tone(783.99, 1046.5, 0.16, 'triangle', 0.095, 0.14);
          break;
        case 'jump': this.tone(240, 520, 0.11, 'square', 0.06); break;
        case 'stick': this.tone(420, 140, 0.09, 'sawtooth', 0.06); break;
        case 'ribbon':
          this.tone(680, 980, 0.10, 'triangle', 0.065);
          this.tone(920, 520, 0.08, 'sine', 0.05, 0.04);
          break;
        case 'slingshot': this.tone(520, 260, 0.07, 'square', 0.055); break;
        case 'boomerang':
          this.tone(480, 760, 0.08, 'triangle', 0.06, 0);
          this.tone(760, 460, 0.08, 'triangle', 0.05, 0.07);
          break;
        case 'bubble': this.tone(560, 920, 0.09, 'sine', 0.065); break;
        case 'marble':
          this.tone(1100, 780, 0.055, 'square', 0.045, 0);
          this.tone(1320, 940, 0.055, 'square', 0.04, 0.03);
          break;
        case 'guard': this.tone(980, 1280, 0.06, 'square', 0.06); break;
        case 'coin':
          // ピコーン！と気持ちいい高音のコイン音
          this.tone(987.77, 1046.5, 0.055, 'square', 0.065, 0);
          this.tone(1318.5, 1396.9, 0.22, 'triangle', 0.085, 0.05);
          this.tone(1318.5, 1318.5, 0.16, 'sine', 0.05, 0.05);
          break;
        case 'checkpoint':
          this.tone(587.33, 587.33, 0.07, 'square', 0.06, 0);
          this.tone(880, 1174.7, 0.16, 'triangle', 0.08, 0.07);
          break;
        case 'item':
          this.tone(523.25, 523.25, 0.06, 'square', 0.065, 0);
          this.tone(659.25, 659.25, 0.06, 'square', 0.065, 0.06);
          this.tone(1046.5, 1046.5, 0.16, 'triangle', 0.08, 0.12);
          break;
        case 'heal':
          this.tone(440, 660, 0.09, 'triangle', 0.075, 0);
          this.tone(660, 880, 0.14, 'sine', 0.075, 0.08);
          break;
        case 'oneup':
          this.tone(659.25, 659.25, 0.07, 'square', 0.065, 0);
          this.tone(783.99, 783.99, 0.07, 'square', 0.065, 0.07);
          this.tone(1318.5, 1318.5, 0.07, 'square', 0.065, 0.14);
          this.tone(1046.5, 1046.5, 0.07, 'square', 0.065, 0.21);
          this.tone(1174.7, 1568.0, 0.18, 'triangle', 0.08, 0.28);
          break;
        case 'star':
          this.tone(587.33, 880, 0.10, 'square', 0.07, 0);
          this.tone(880, 1174.7, 0.16, 'square', 0.07, 0.09);
          break;
        case 'countBeep':
          this.tone(660, 660, 0.09, 'square', 0.07);
          break;
        case 'countGo':
          this.tone(1046.5, 1318.5, 0.22, 'triangle', 0.10);
          break;
        case 'transform':
          this.tone(523.25, 783.99, 0.12, 'triangle', 0.08, 0);
          this.tone(659.25, 1046.5, 0.14, 'square', 0.07, 0.10);
          this.tone(1046.5, 1568.0, 0.28, 'triangle', 0.09, 0.24);
          break;
        case 'spring':
          this.tone(240, 740, 0.16, 'sine', 0.09, 0);
          this.tone(480, 880, 0.12, 'triangle', 0.07, 0.06);
          break;
        case 'switch':
          this.tone(580, 880, 0.08, 'square', 0.07, 0);
          this.tone(880, 1175, 0.12, 'triangle', 0.08, 0.06);
          break;
        case 'breakWall':
          this.tone(180, 70, 0.16, 'sawtooth', 0.09, 0);
          this.tone(120, 50, 0.18, 'square', 0.08, 0.04);
          break;
        case 'arenaLock':
          this.tone(330, 220, 0.12, 'sawtooth', 0.07, 0);
          this.tone(220, 165, 0.16, 'sawtooth', 0.08, 0.10);
          break;
        case 'stomp':
          this.tone(320, 110, 0.09, 'square', 0.075, 0);
          this.tone(260, 580, 0.10, 'triangle', 0.065, 0.05);
          break;
        case 'enemyHit': this.tone(360, 200, 0.06, 'sawtooth', 0.055); break;
        case 'enemyDefeat':
          this.tone(420, 160, 0.11, 'sawtooth', 0.065, 0);
          this.tone(620, 880, 0.08, 'triangle', 0.06, 0.05);
          break;
        case 'hurt': this.tone(210, 90, 0.18, 'sawtooth', 0.08); break;
        case 'pause': this.tone(440, 330, 0.08, 'triangle', 0.065); break;
        case 'clear':
          this.tone(523.25, 523.25, 0.09, 'square', 0.065, 0);
          this.tone(659.25, 659.25, 0.09, 'square', 0.065, 0.09);
          this.tone(783.99, 783.99, 0.09, 'square', 0.065, 0.18);
          this.tone(1046.5, 1046.5, 0.28, 'triangle', 0.09, 0.27);
          break;
        case 'land': this.tone(110, 65, 0.05, 'triangle', 0.04); break;
        case 'bearStomp': this.tone(95, 42, 0.18, 'triangle', 0.09); break;
        case 'quizStart':
          this.tone(392.0, 392.0, 0.08, 'square', 0.07, 0);
          this.tone(523.25, 523.25, 0.08, 'square', 0.07, 0.08);
          this.tone(659.25, 783.99, 0.18, 'triangle', 0.09, 0.16);
          break;
        case 'correct':
          this.tone(659.25, 659.25, 0.07, 'square', 0.07, 0);
          this.tone(987.77, 1318.5, 0.16, 'triangle', 0.09, 0.07);
          break;
        case 'wrong':
          this.tone(220, 180, 0.10, 'sawtooth', 0.08, 0);
          this.tone(160, 120, 0.18, 'sawtooth', 0.08, 0.10);
          break;
        default: break;
      }
    },
  };

  /* =====================================================================
     共通入力マネージャ（Input）: キーボード ＋ マルチタッチを一元管理
     ===================================================================== */
  const Input = {
    actions: ['left', 'right', 'up', 'down', 'jump', 'action', 'pause'],
    sources: {
      kb: { left: false, right: false, up: false, down: false, jump: false, action: false, pause: false },
      touch: { left: false, right: false, up: false, down: false, jump: false, action: false, pause: false },
    },
    curr: { left: false, right: false, up: false, down: false, jump: false, action: false, pause: false },
    prev: { left: false, right: false, up: false, down: false, jump: false, action: false, pause: false },
    onDebugToggle: null,
    onActionKey: null,
    onNumberKey: null,
    onFirstInteraction: null,

    init() {
      this._bindKeyboard();
      this._bindTouchControls();
    },

    update() {
      for (const a of this.actions) {
        this.prev[a] = this.curr[a];
        this.curr[a] = Boolean(this.sources.kb[a] || this.sources.touch[a]);
      }
    },

    pressed(action) { return Boolean(this.curr[action] && !this.prev[action]); },
    down(action) { return Boolean(this.curr[action]); },
    released(action) { return Boolean(!this.curr[action] && this.prev[action]); },

    getDebugString() {
      const list = [];
      if (this.curr.left) list.push('L');
      if (this.curr.right) list.push('R');
      if (this.curr.up) list.push('U');
      if (this.curr.down) list.push('D');
      if (this.curr.jump) list.push('A');
      if (this.curr.action) list.push('B');
      return list.length ? list.join(' ') : '-';
    },

    _mapKey(e) {
      const code = e.code;
      const key = e.key ? e.key.toLowerCase() : '';
      if (code === 'ArrowLeft') return 'left';
      if (code === 'ArrowRight') return 'right';
      if (code === 'ArrowUp') return 'up';
      if (code === 'ArrowDown') return 'down';
      if (code === 'Numpad0' || code === 'Digit0' || code === 'KeyZ' || code === 'KeyJ' || key === '0' || key === 'z' || key === 'j') return 'jump';
      if (code === 'NumpadDecimal' || code === 'Period' || code === 'KeyX' || code === 'KeyK' || key === '.' || key === 'x' || key === 'k') return 'action';
      if (code === 'Enter' || key === 'enter') return 'pause';
      return null;
    },

    _bindKeyboard() {
      window.addEventListener('keydown', (e) => {
        if (this.onFirstInteraction) this.onFirstInteraction();
        if (e.code === 'KeyD' && !e.repeat) {
          if (this.onDebugToggle) this.onDebugToggle();
          return;
        }
        if (!e.repeat && this.onNumberKey) {
          if (e.code === 'Digit1' || e.code === 'Numpad1') { e.preventDefault(); this.onNumberKey(0); return; }
          if (e.code === 'Digit2' || e.code === 'Numpad2') { e.preventDefault(); this.onNumberKey(1); return; }
          if (e.code === 'Digit3' || e.code === 'Numpad3') { e.preventDefault(); this.onNumberKey(2); return; }
          if (e.code === 'Digit4' || e.code === 'Numpad4') { e.preventDefault(); this.onNumberKey(3); return; }
        }
        const action = this._mapKey(e);
        if (action) {
          e.preventDefault();
          if (!e.repeat && this.onActionKey) this.onActionKey(action);
          this.sources.kb[action] = true;
        }
      }, { passive: false });

      window.addEventListener('keyup', (e) => {
        const action = this._mapKey(e);
        if (action) {
          e.preventDefault();
          this.sources.kb[action] = false;
        }
      }, { passive: false });

      window.addEventListener('blur', () => {
        for (const a of this.actions) {
          this.sources.kb[a] = false;
          this.sources.touch[a] = false;
        }
      });
    },

    _bindTouchControls() {
      const dpad = document.getElementById('dpad');
      const dpadKnob = document.getElementById('dpad-knob');
      const dirEls = {
        up: dpad.querySelector('[data-dir="up"]'),
        down: dpad.querySelector('[data-dir="down"]'),
        left: dpad.querySelector('[data-dir="left"]'),
        right: dpad.querySelector('[data-dir="right"]'),
      };

      const setDpadState = (dx, dy) => {
        const left = dx < -0.26;
        const right = dx > 0.26;
        const up = dy < -0.35;
        const down = dy > 0.35;
        this.sources.touch.left = left;
        this.sources.touch.right = right;
        this.sources.touch.up = up;
        this.sources.touch.down = down;

        dirEls.left.classList.toggle('active', left);
        dirEls.right.classList.toggle('active', right);
        dirEls.up.classList.toggle('active', up);
        dirEls.down.classList.toggle('active', down);

        const maxShift = 22;
        const len = Math.hypot(dx, dy);
        const clamped = len > 1 ? 1 / len : 1;
        dpadKnob.style.transform = `translate(${dx * clamped * maxShift}px, ${dy * clamped * maxShift}px)`;
      };

      let dpadPointerId = null;
      const updateDpadFromEvent = (e) => {
        const rect = dpad.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const radius = Math.max(24, rect.width * 0.42);
        setDpadState((e.clientX - cx) / radius, (e.clientY - cy) / radius);
      };

      dpad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.onFirstInteraction) this.onFirstInteraction();
        if (dpadPointerId !== null) return;
        dpadPointerId = e.pointerId;
        try { dpad.setPointerCapture(e.pointerId); } catch (_) {}
        updateDpadFromEvent(e);
      }, { passive: false });

      dpad.addEventListener('pointermove', (e) => {
        if (e.pointerId !== dpadPointerId) return;
        e.preventDefault();
        updateDpadFromEvent(e);
      }, { passive: false });

      const endDpad = (e) => {
        if (e.pointerId !== dpadPointerId) return;
        e.preventDefault();
        dpadPointerId = null;
        setDpadState(0, 0);
      };
      dpad.addEventListener('pointerup', endDpad, { passive: false });
      dpad.addEventListener('pointercancel', endDpad, { passive: false });

      const bindActionButton = (id, actionName) => {
        const btn = document.getElementById(id);
        const activePointers = new Set();
        const sync = () => {
          const isDown = activePointers.size > 0;
          this.sources.touch[actionName] = isDown;
          btn.classList.toggle('active', isDown);
        };
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.onFirstInteraction) this.onFirstInteraction();
          activePointers.add(e.pointerId);
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
          sync();
        }, { passive: false });
        const release = (e) => {
          if (!activePointers.has(e.pointerId)) return;
          e.preventDefault();
          activePointers.delete(e.pointerId);
          sync();
        };
        btn.addEventListener('pointerup', release, { passive: false });
        btn.addEventListener('pointercancel', release, { passive: false });
      };

      bindActionButton('btn-a', 'jump');
      bindActionButton('btn-b', 'action');
    },
  };

  /* =====================================================================
     ステージインスタンス生成（STAGES配列のデータを実行状態へ変換）
     ===================================================================== */
  function createAnimalEnemy(kind, x, groundY, minX, maxX, phase = 0) {
    // 敵HPを引き上げて武器・変身攻撃の差別化を明確にする
    const specs = {
      mouse:    { w: 16, h: 12, hp: 3,  vx: -68, ground: true,  score: 150, boss: false },
      dog:      { w: 22, h: 16, hp: 4,  vx: -36, ground: true,  score: 200, boss: false },
      tanuki:   { w: 20, h: 18, hp: 5,  vx: -34, ground: true,  score: 250, boss: false },
      wolf:     { w: 24, h: 18, hp: 5,  vx: -42, ground: true,  score: 300, boss: false },
      boar:     { w: 26, h: 18, hp: 6,  vx: -30, ground: true,  score: 350, boss: false },
      bear:     { w: 32, h: 30, hp: 10, vx: -24, ground: true,  score: 500, boss: false },
      bossBear: { w: 46, h: 42, hp: 22, vx: -34, ground: true,  score: 2000, boss: true },
      pigeon:   { w: 18, h: 14, hp: 3,  vx: -48, ground: false, score: 150, boss: false },
      crow:     { w: 20, h: 16, hp: 4,  vx: -40, ground: false, score: 250, boss: false },
    };
    const s = specs[kind];
    return {
      kind,
      boss: s.boss,
      x,
      y: s.ground ? groundY - s.h : groundY,
      homeY: groundY,
      w: s.w,
      h: s.h,
      vx: s.vx,
      vy: 0,
      facing: s.vx >= 0 ? 1 : -1,
      minX,
      maxX,
      hp: s.hp,
      maxHp: s.hp,
      scoreValue: s.score,
      alive: true,
      deadTimer: 0,
      hitFlash: 0,
      phase,
      aiState: 'patrol',
      aiTimer: 1.5 + (phase % 1.2),
      grounded: s.ground,
    };
  }

  function buildStageInstance(index) {
    const def = STAGES[index] || STAGES[0];
    const motes = [];
    for (let i = 0; i < 36; i++) {
      motes.push({
        x: (i * 73) % def.width,
        y: 26 + ((i * 41) % 192),
        speedX: 4 + (i % 5) * 2.2,
        phase: i * 0.9,
        size: i % 3 === 0 ? 2 : 1,
      });
    }

    // ステージごとの小ボス設定（名前・セリフ付き、ゴール手前に配置）
    const miniBossMap = {
      1: { kind: 'mouse',  name: 'ネズミ親分',   line: '「チュー！ ここから先は通さないぞ！」' },
      2: { kind: 'pigeon', name: 'ハト隊長',     line: '「駅のホームを守るのがオイラの仕事だ！」' },
      3: { kind: 'crow',   name: 'カラス参謀',   line: '「カーッ！ 電車の勝負、受けてみろ！」' },
      4: { kind: 'tanuki', name: 'タヌキ番長',   line: '「ポンポコ！ 知恵比べで勝負だ！」' },
      5: { kind: 'dog',    name: '番犬ボス',     line: '「ワンッ！ 町の通り道は渡さないぞ！」' },
      6: { kind: 'boar',   name: 'イノシシ頭領', line: '「フゴッ！ 森の試練を越えてみろ！」' },
      7: { kind: 'wolf',   name: 'オオカミ隊長', line: '「ワオーン！ 頭脳戦と行こうか！」' },
      8: { kind: 'bear',   name: '大クマ',       line: '「ガオーッ！ 山奥をなめるなよ！」' },
      9: { kind: 'bossBear', name: 'キング熊',   line: '「山頂の番人はこのオレだ！」' },
      10: { kind: 'bossBear', name: 'グランド熊',  line: '「最後の試練だ！ 全力でかかってこい！」' },
    };
    // 小ボス（クイズバトル）を中盤・チェックポイント手前に配置（撃破でアイテムドロップ→後半戦→中ボス→ゴール）
    const mbInfo = miniBossMap[def.id] || { kind: 'dog', name: '小ボス', line: '「クイズで勝負だ！」' };
    const mbX = def.checkpoint ? Math.max(380, def.checkpoint.x - 170) : Math.max(600, def.goal.x - 220);
    // 小ボス直下の地面高さを探索（なければ224）
    let mbGroundY = 224;
    for (const s of def.solids) {
      if (s.kind === 'ground' && mbX >= s.x && mbX <= s.x + s.w) {
        mbGroundY = s.y;
        break;
      }
    }
    const mb = {
      kind: mbInfo.kind,
      name: mbInfo.name,
      line: mbInfo.line,
      x: mbX,
      y: mbGroundY - 34,
      groundY: mbGroundY,
      w: mbInfo.kind === 'bossBear' ? 46 : 30,
      h: mbInfo.kind === 'bossBear' ? 42 : 28,
      facing: -1,
      hp: 5,
      maxHp: 5,
      hitFlash: 0,
      attackAnim: 0,
      defeated: false,
      phase: 0,
    };

    // ステージごとの3段目（高台ボーナス足場＋アイテム）を全ステージへ自動補完
    const tier3Spots = {
      2: { x: 400, y: 104, item: 'invincible' },
      3: { x: 640, y: 104, item: 'oneup' },
      4: { x: 920, y: 100, item: 'invincible' },
      5: { x: 480, y: 104, item: 'oneup' },
      6: { x: 1780, y: 96, item: 'heal' },
      7: { x: 1120, y: 104, item: 'oneup' },
      8: { x: 1740, y: 106, item: 'oneup' },
      9: { x: 1550, y: 104, item: 'oneup' },
      10: { x: 1580, y: 104, item: 'invincible' },
    };
    const solidsCopy = def.solids.map((s) => ({ ...s }));
    const coinsCopy = def.coins.map(([x, y], i) => ({ x, y, collected: false, phase: i * 0.5 }));

    // 無敵・武器・回復アイテムの出現数をさらに厳格に制限
    // （無敵: 最大1個 / 武器: 各最大1個 / 回復ハート: ステージ1,4,7,10のみ最大1個）
    const allowStageHeal = def.id === 1 || def.id === 4 || def.id === 7 || def.id === 10;
    const rawItems = def.items.map((it, i) => ({ ...it, collected: false, phase: i * 0.7 }));
    const itemsCopy = [];
    let invCount = 0;
    let wACount = 0;
    let wBCount = 0;
    let healCount = 0;
    for (const it of rawItems) {
      if (it.kind === 'invincible') {
        if (invCount >= 1) continue;
        invCount += 1;
      } else if (it.kind === 'weaponA') {
        if (wACount >= 1) continue;
        wACount += 1;
      } else if (it.kind === 'weaponB') {
        if (wBCount >= 1) continue;
        wBCount += 1;
      } else if (it.kind === 'heal') {
        if (!allowStageHeal || healCount >= 1) continue;
        healCount += 1;
      }
      itemsCopy.push(it);
    }

    // マリオ風「下から叩いて壊せるレンガ／？アイテムブロック」（18x18、地面歩行で頭に当たらない高さ）
    const rawBlocks = def.id === 1
      ? [
        { x: 112, y: 148, kind: 'brick' },
        { x: 132, y: 148, kind: 'question', drop: 'coin' },
        { x: 152, y: 148, kind: 'brick' },
        { x: 472, y: 148, kind: 'question', drop: 'coin' },
        { x: 1036, y: 148, kind: 'brick' },
        { x: 1056, y: 148, kind: 'question', drop: 'weaponA' },
        { x: 1076, y: 148, kind: 'brick' },
        { x: 3560, y: 148, kind: 'brick' },
        { x: 3580, y: 148, kind: 'question', drop: 'invincible' },
        { x: 3600, y: 148, kind: 'brick' },
      ]
      : [
        { x: 140, y: 148, kind: 'brick' },
        { x: 160, y: 148, kind: 'question', drop: 'coin' },
        { x: 180, y: 148, kind: 'brick' },
      ];

    // 足場（solids）と重なるブロックを自動除外して重なりゼロを保証
    const blocks = rawBlocks.filter((bl) => {
      const bx = bl.x - 4;
      const by = bl.y - 24;
      const bw = 26;
      const bh = 46;
      return !solidsCopy.some((s) =>
        bx < s.x + s.w && bx + bw > s.x && by < s.y + s.h && by + bh > s.y
      );
    });

    const t3 = tier3Spots[def.id];
    if (t3) {
      // 3段目まで楽に登れるように2段目の足場と3段目＋アイテム・コインをセット配置
      solidsCopy.push({ x: t3.x - 84, y: t3.y + 42, w: 72, h: 12, kind: 'platform' });
      solidsCopy.push({ x: t3.x, y: t3.y, w: 78, h: 12, kind: 'platform' });
      itemsCopy.push({ kind: t3.item, x: t3.x + 39, y: t3.y - 18, collected: false, phase: 1.5 });
      coinsCopy.push({ x: t3.x + 18, y: t3.y - 18, collected: false, phase: 0.3 });
      coinsCopy.push({ x: t3.x + 60, y: t3.y - 18, collected: false, phase: 0.9 });
    }

    const stageEnemies = def.enemies.map(([kind, x, gy, minX, maxX, phase]) => createAnimalEnemy(kind, x, gy, minX, maxX, phase));
    // ゴール手前に高HPの中ボス（まだbossBearが居なければ自動配置）
    if (!stageEnemies.some((e) => e.boss)) {
      const gGroundY = def.goal.y + def.goal.h;
      const bossX = Math.max(320, def.goal.x - 180);
      stageEnemies.push(createAnimalEnemy('bossBear', bossX, gGroundY, Math.max(0, bossX - 220), Math.min(def.width - 40, def.goal.x - 36), 0.0));
    }

    return {
      id: def.id,
      name: def.name,
      theme: def.theme,
      width: def.width,
      spawn: { ...def.spawn },
      checkpoint: def.checkpoint ? { ...def.checkpoint, reached: false } : null,
      goal: { ...def.goal },
      miniBoss: mb,
      solids: solidsCopy,
      coins: coinsCopy,
      items: itemsCopy,
      enemies: stageEnemies,
      props: (def.props || []).map((pr) => ({ ...pr })),
      arenas: (def.arenas || []).map((a) => ({
        ...a,
        active: false,
        cleared: false,
        waveIndex: -1,
        waveEnemies: [],
        waves: a.waves.map((w) => w.map((e) => [...e])),
      })),
      springs: (def.springs || []).map((sp) => ({ ...sp, w: 28, h: 12, anim: 0 })),
      switches: (def.switches || []).map((sw) => ({ ...sw, w: 22, h: 12, pressed: false })),
      shutters: (def.shutters || []).map((sh) => ({ ...sh, openProgress: 0, open: false })),
      breakables: (def.breakables || []).map((bw) => ({ ...bw, maxHp: bw.hp, broken: false, hitFlash: 0 })),
      blocks: blocks.map((bl) => ({
        ...bl, w: 18, h: 18, broken: false, used: false, bumpAnim: 0,
      })),
      motes,
    };
  }

  /* =====================================================================
     キャラクター描画ヘルパー
     ===================================================================== */
  function drawCharacterSprite(targetCtx, charId, opts) {
    const {
      x = 0, y = 0, facing = 1, grounded = true,
      vx = 0, vy = 0, animTime = 0, attacking = false, attackProgress = 0,
      hurting = false, transformed = false, starTint = null, scale = 1, time = 0,
    } = opts;

    const transformKey = charId === 'boy' ? 'boyTransform' : 'girlTransform';
    const assetKey = transformed && Assets.has(transformKey) ? transformKey : charId;

    if (Assets.has(assetKey)) {
      const cfg = CONFIG.ASSETS[assetKey];
      const img = Assets.images[assetKey];
      const cols = cfg.cols || 6;
      const rows = cfg.rows || 5;
      const sw = img.width / cols;
      const sh = img.height / rows;
      const rMap = cfg.rowsMap || { idle: 0, walk: 1, jump: 2, attack: 3, damage: 4 };

      let row = rMap.idle;
      let col = 0;

      if (hurting) {
        row = rMap.damage;
        col = Math.floor(time * 10) % 3;
      } else if (attacking) {
        row = rMap.attack;
        col = Math.min(cols - 1, Math.floor(Math.max(0, Math.min(0.999, attackProgress)) * cols));
      } else if (!grounded) {
        row = rMap.jump;
        // 上昇中は前半(0〜2)、下降中は後半(3〜5)
        if (vy < -40) col = Math.min(2, Math.floor((time * 8) % 3));
        else if (vy > 40) col = 3 + (Math.floor(time * 6) % 2);
        else col = 2;
      } else if (Math.abs(vx) > 8) {
        row = rMap.walk;
        col = Math.floor(animTime * 6) % cols;
      } else {
        row = rMap.idle;
        col = Math.floor(time * 5.5) % cols;
      }

      const drawH = cfg.drawHeight || 38;
      const drawW = drawH * (sw / sh);

      targetCtx.save();
      targetCtx.imageSmoothingEnabled = false;
      targetCtx.translate(x, y);
      targetCtx.scale(facing * scale, scale);
      targetCtx.drawImage(
        img,
        col * sw, row * sh, sw, sh,
        -drawW / 2, -drawH * 0.96, drawW, drawH
      );
      targetCtx.restore();
      return;
    }

    const isBoy = charId === 'boy';
    const isWalking = grounded && Math.abs(vx) > 8;
    const step = isWalking ? Math.round(Math.sin(animTime * 11) * 2.5) : 0;
    const bob = isWalking ? Math.abs(step) : 0;

    targetCtx.save();
    targetCtx.translate(x, y);
    targetCtx.scale(facing * scale, scale);

    if (isBoy) {
      const scarfWave = Math.round(Math.sin(time * 12) * 2);
      targetCtx.fillStyle = starTint || '#e84855';
      targetCtx.fillRect(-10, -14 - bob + (scarfWave > 0 ? 1 : 0), 7, 3);
      targetCtx.fillRect(-13, -13 - bob + scarfWave, 4, 2);

      targetCtx.fillStyle = '#2d3559';
      if (!grounded) {
        targetCtx.fillRect(-5, -6, 4, 5);
        targetCtx.fillRect(2, -8, 4, 6);
      } else {
        targetCtx.fillRect(-5 + step, -6, 4, 6);
        targetCtx.fillRect(1 - step, -6, 4, 6);
      }

      targetCtx.fillStyle = starTint || '#3b82c4';
      targetCtx.fillRect(-6, -15 - bob, 12, 10);
      targetCtx.fillStyle = '#f5d073';
      targetCtx.fillRect(-6, -9 - bob, 12, 2);

      targetCtx.fillStyle = '#ffe0bd';
      targetCtx.fillRect(-5, -23 - bob, 10, 8);
      targetCtx.fillStyle = '#1f243d';
      targetCtx.fillRect(-6, -25 - bob, 12, 4);
      targetCtx.fillRect(-6, -22 - bob, 3, 4);
      targetCtx.fillRect(3, -26 - bob, 3, 2);

      targetCtx.fillStyle = '#1a1f36';
      targetCtx.fillRect(1, -20 - bob, 2, 3);
    } else {
      const hairWave = Math.round(Math.sin(time * 10) * 1.5);
      targetCtx.fillStyle = '#5c3148';
      targetCtx.fillRect(-10, -20 - bob + hairWave, 5, 7);
      targetCtx.fillStyle = starTint || '#ff8ec6';
      targetCtx.fillRect(-9, -22 - bob, 4, 3);

      targetCtx.fillStyle = '#fff5ee';
      if (!grounded) {
        targetCtx.fillRect(-4, -5, 3, 4);
        targetCtx.fillRect(2, -7, 3, 5);
      } else {
        targetCtx.fillRect(-4 + step, -5, 3, 5);
        targetCtx.fillRect(1 - step, -5, 3, 5);
      }
      targetCtx.fillStyle = '#703d3a';
      targetCtx.fillRect(-4 + (grounded ? step : 0), -2, 4, 2);
      targetCtx.fillRect(1 - (grounded ? step : -1), -2, 4, 2);

      targetCtx.fillStyle = starTint || '#e85d99';
      targetCtx.fillRect(-6, -15 - bob, 12, 7);
      targetCtx.fillStyle = starTint || '#ff9ec9';
      targetCtx.fillRect(-7, -9 - bob, 14, 4);
      targetCtx.fillStyle = '#fff4c2';
      targetCtx.fillRect(-6, -10 - bob, 12, 2);

      targetCtx.fillStyle = '#ffe6cf';
      targetCtx.fillRect(-5, -23 - bob, 10, 8);
      targetCtx.fillStyle = '#5c3148';
      targetCtx.fillRect(-6, -25 - bob, 12, 4);
      targetCtx.fillRect(-6, -22 - bob, 3, 6);
      targetCtx.fillRect(4, -22 - bob, 2, 3);

      targetCtx.fillStyle = '#38182e';
      targetCtx.fillRect(1, -20 - bob, 2, 3);
      targetCtx.fillStyle = '#ff9bb3';
      targetCtx.fillRect(0, -17 - bob, 2, 1);
    }

    targetCtx.restore();
  }

  /* =====================================================================
     メインゲーム状態・ロジック
     ===================================================================== */
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;

  const ui = {
    body: document.body,
    btnStart: document.getElementById('btn-start'),
    btnTitleStages: document.getElementById('btn-title-stages'),
    btnPause: document.getElementById('btn-pause'),
    btnDebug: document.getElementById('btn-debug'),
    btnResume: document.getElementById('btn-resume'),
    btnRestart: document.getElementById('btn-restart'),
    btnPauseStages: document.getElementById('btn-pause-stages'),
    btnSound: document.getElementById('btn-sound'),
    btnClearNext: document.getElementById('btn-clear-next'),
    btnClearStages: document.getElementById('btn-clear-stages'),
    btnGameoverRetry: document.getElementById('btn-gameover-retry'),
    btnStageselectClose: document.getElementById('btn-stageselect-close'),
    overlayTitle: document.getElementById('overlay-title'),
    overlayCharSelect: document.getElementById('overlay-charselect'),
    overlayStageSelect: document.getElementById('overlay-stageselect'),
    overlayCountdown: document.getElementById('overlay-countdown'),
    countdownText: document.getElementById('countdown-text'),
    overlayTransform: document.getElementById('overlay-transform'),
    transformLabel: document.getElementById('transform-label'),
    overlayAutoClear: document.getElementById('overlay-autoclear'),
    autoClearTitle: document.getElementById('autoclear-title'),
    autoClearSub: document.getElementById('autoclear-sub'),
    overlayEnding: document.getElementById('overlay-ending'),
    endingCanvas: document.getElementById('ending-canvas'),
    endingScore: document.getElementById('ending-score'),
    btnEndingTitle: document.getElementById('btn-ending-title'),
    overlayCutin: document.getElementById('overlay-cutin'),
    cutinBossName: document.getElementById('cutin-boss-name'),
    cutinBossLine: document.getElementById('cutin-boss-line'),
    overlayQuiz: document.getElementById('overlay-quiz'),
    battleCanvas: document.getElementById('battle-canvas'),
    battlePlayerName: document.getElementById('battle-player-name'),
    battleBossBar: document.getElementById('battle-boss-bar'),
    overlayPause: document.getElementById('overlay-pause'),
    overlayClear: document.getElementById('overlay-clear'),
    overlayGameover: document.getElementById('overlay-gameover'),
    quizBossName: document.getElementById('quiz-boss-name'),
    quizProgress: document.getElementById('quiz-progress'),
    quizCategory: document.getElementById('quiz-category'),
    quizTimerText: document.getElementById('quiz-timer-text'),
    quizTimerBar: document.getElementById('quiz-timer-bar'),
    quizPlayerHp: document.getElementById('quiz-player-hp'),
    quizQuestion: document.getElementById('quiz-question'),
    btnQuizSpeak: document.getElementById('btn-quiz-speak'),
    quizChoices: Array.from(document.querySelectorAll('#quiz-choices .quiz-choice-btn')),
    quizFeedback: document.getElementById('quiz-feedback'),
    stageGrid: document.getElementById('stage-grid'),
    pauseStageLabel: document.getElementById('pause-stage-label'),
    clearKicker: document.getElementById('clear-kicker'),
    clearTitle: document.getElementById('clear-title'),
    clearSummary: document.getElementById('clear-summary'),
    gameoverSummary: document.getElementById('gameover-summary'),
    charBoy: document.getElementById('char-boy'),
    charGirl: document.getElementById('char-girl'),
    previewBoy: document.getElementById('preview-boy'),
    previewGirl: document.getElementById('preview-girl'),
    btnCharConfirm: document.getElementById('btn-char-confirm'),
    debugOverlay: document.getElementById('debug-overlay'),
  };

  const Game = {
    mode: 'title', // 'title' | 'charSelect' | 'stageSelect' | 'playing' | 'paused' | 'clear' | 'gameover'
    stageSelectReturnMode: 'title',
    currentStageIndex: 0,
    selectedChar: 'boy',
    debugVisible: false,
    time: 0,
    accumulator: 0,
    lastFrameTime: 0,
    fpsSmooth: 60,
    hitstopTimer: 0,
    shakeTimer: 0,
    shakeStrength: 0,

    stage: null,
    player: null,
    projectiles: [],
    camera: { x: 0, y: 0 },
    particles: [],
    popups: [],
    collectedCoins: 0,
    score: 0,
    lives: CONFIG.PHYSICS.INITIAL_LIVES,
    countdownTimerId: null,
    transformTimerId: null,
    autoClearTimerId: null,
    activeArena: null,
    goArrowTimer: 0,
    dyingTimer: 0,
    dyingHopped: false,
    damagePopups: [],
    enemyProjectiles: [],
    quiz: {
      questions: [],
      qIndex: 0,
      selectedIdx: 0,
      locked: false,
      timerId: null,
      cutinTimerId: null,
      timeLimit: 10.0,
      timeLeft: 10.0,
      playerAttackAnim: 0,
      playerHurtAnim: 0,
      bossHitAnim: 0,
      bossAttackAnim: 0,
      arenaShake: 0,
      particles: [],
    },

    init() {
      Assets.loadAll();
      Input.init();
      Input.onFirstInteraction = () => AudioFX.unlock();
      Input.onDebugToggle = () => this.toggleDebug();
      Input.onActionKey = (action) => this.handleMenuOrPauseKey(action);
      Input.onNumberKey = (numIdx) => {
        if (this.mode === 'quiz_battle') {
          this.selectQuizChoice(numIdx);
          this.submitQuizAnswer(numIdx);
        }
      };

      this._buildStageSelectButtons();
      this._bindUI();
      this.loadStage(0, true);
      this.setMode('title');
      this.updateCharSelectUI();

      this.lastFrameTime = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    },

    _buildStageSelectButtons() {
      ui.stageGrid.innerHTML = '';
      STAGES.forEach((st, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stage-tile-btn';
        btn.dataset.stageIndex = String(idx);
        btn.innerHTML = `<span class="stage-tile-num">STAGE ${st.id}</span><span class="stage-tile-name">${st.name}</span>`;
        btn.addEventListener('click', () => {
          AudioFX.unlock();
          AudioFX.play('select');
          this.currentStageIndex = idx;
          this.loadStage(idx, true);
          if (this.stageSelectReturnMode === 'title') {
            this.setMode('charSelect');
          } else {
            this.lives = Math.max(this.lives, CONFIG.PHYSICS.INITIAL_LIVES);
            this.startStageCountdown();
          }
        });
        ui.stageGrid.appendChild(btn);
      });
    },

    _refreshStageSelectHighlight() {
      const buttons = ui.stageGrid.querySelectorAll('.stage-tile-btn');
      buttons.forEach((btn) => {
        const idx = Number(btn.dataset.stageIndex);
        btn.classList.toggle('current', idx === this.currentStageIndex);
      });
    },

    _bindUI() {
      ui.btnStart.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.play('select');
        this.setMode('charSelect');
      });

      ui.btnTitleStages.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.play('select');
        this.stageSelectReturnMode = 'title';
        this.setMode('stageSelect');
      });

      ui.btnStageselectClose.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.play('pause');
        this.setMode(this.stageSelectReturnMode);
      });

      ui.charBoy.addEventListener('click', () => {
        AudioFX.unlock();
        this.selectCharacter('boy');
      });
      ui.charGirl.addEventListener('click', () => {
        AudioFX.unlock();
        this.selectCharacter('girl');
      });
      ui.btnCharConfirm.addEventListener('click', () => {
        AudioFX.unlock();
        this.startNewGame(this.currentStageIndex);
      });

      ui.btnPause.addEventListener('click', (e) => {
        e.stopPropagation();
        AudioFX.unlock();
        if (this.mode === 'playing') {
          AudioFX.play('pause');
          this.setMode('paused');
        } else if (this.mode === 'paused') {
          AudioFX.play('pause');
          this.setMode('playing');
        }
      });

      ui.btnDebug.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleDebug();
      });

      ui.btnResume.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.play('pause');
        this.setMode('playing');
      });

      ui.btnRestart.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.play('start');
        this.loadStage(this.currentStageIndex, true);
        this.startStageCountdown();
      });

      ui.btnPauseStages.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.play('select');
        this.stageSelectReturnMode = 'paused';
        this.setMode('stageSelect');
      });

      ui.btnSound.addEventListener('click', () => {
        const on = AudioFX.toggle();
        ui.btnSound.textContent = on ? '音 ON' : '音 OFF';
      });

      ui.btnClearNext.addEventListener('click', () => {
        AudioFX.unlock();
        this.advanceAfterClear();
      });

      ui.btnClearStages.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.play('select');
        this.stageSelectReturnMode = 'clear';
        this.setMode('stageSelect');
      });

      ui.btnGameoverRetry.addEventListener('click', () => {
        AudioFX.unlock();
        this.startNewGame(this.currentStageIndex);
      });

      if (ui.btnEndingTitle) {
        ui.btnEndingTitle.addEventListener('click', () => {
          AudioFX.unlock();
          AudioFX.play('select');
          this.setMode('title');
        });
      }

      if (ui.overlayCutin) {
        ui.overlayCutin.addEventListener('click', () => {
          if (this.mode === 'cutin') {
            AudioFX.unlock();
            this.enterQuizBattle();
          }
        });
      }

      ui.quizChoices.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          if (this.mode !== 'quiz_battle') return;
          AudioFX.unlock();
          this.selectQuizChoice(idx);
          this.submitQuizAnswer(idx);
        });
      });

      if (ui.btnQuizSpeak) {
        ui.btnQuizSpeak.addEventListener('click', (e) => {
          e.stopPropagation();
          const q = this.quiz.questions[this.quiz.qIndex];
          if (q && q.speakText) {
            AudioFX.unlock();
            AudioFX.speakEnglish(q.speakText);
          }
        });
      }
    },

    selectCharacter(charId) {
      if (this.selectedChar !== charId) {
        this.selectedChar = charId;
        AudioFX.play('select');
      }
      this.updateCharSelectUI();
    },

    updateCharSelectUI() {
      const isBoy = this.selectedChar === 'boy';
      ui.charBoy.classList.toggle('selected', isBoy);
      ui.charBoy.setAttribute('aria-checked', String(isBoy));
      ui.charGirl.classList.toggle('selected', !isBoy);
      ui.charGirl.setAttribute('aria-checked', String(!isBoy));
    },

    startNewGame(stageIndex = 0) {
      AudioFX.play('start');
      this.lives = CONFIG.PHYSICS.INITIAL_LIVES;
      this.score = 0;
      this.currentStageIndex = stageIndex;
      this.loadStage(stageIndex, true);
      this.startStageCountdown();
    },

    startStageCountdown() {
      if (this.countdownTimerId) { clearTimeout(this.countdownTimerId); this.countdownTimerId = null; }
      this.setMode('countdown');
      const steps = ['3', '2', '1', 'GO!'];
      let idx = 0;

      const showStep = () => {
        const label = steps[idx];
        if (ui.countdownText) {
          ui.countdownText.textContent = label;
          ui.countdownText.classList.remove('pop', 'go');
          void ui.countdownText.offsetWidth; // アニメーション再トリガ
          ui.countdownText.classList.add('pop');
          if (label === 'GO!') ui.countdownText.classList.add('go');
        }
        if (label === 'GO!') {
          AudioFX.play('countGo');
          this.setMode('playing');
          if (ui.overlayCountdown) ui.overlayCountdown.classList.remove('hidden');
          this.countdownTimerId = setTimeout(() => {
            this.countdownTimerId = null;
            if (ui.overlayCountdown) ui.overlayCountdown.classList.add('hidden');
          }, 550);
          return;
        }
        AudioFX.play('countBeep');
        idx += 1;
        this.countdownTimerId = setTimeout(showStep, 700);
      };
      showStep();
    },

    advanceAfterClear() {
      if (this.currentStageIndex < STAGES.length - 1) {
        this.currentStageIndex += 1;
        this.loadStage(this.currentStageIndex, false);
        this.startStageCountdown();
      } else {
        this.showEnding();
      }
    },

    showEnding() {
      AudioFX.stopSpeech();
      AudioFX.updateInvincibleBGM(0, false);
      AudioFX.play('clear');
      if (ui.endingScore) ui.endingScore.textContent = `FINAL SCORE: ${this.score}`;
      this.setMode('ending');
    },

    handleMenuOrPauseKey(action) {
      if (this.mode === 'title') {
        if (action === 'pause' || action === 'jump') {
          AudioFX.play('select');
          this.setMode('charSelect');
        }
        return;
      }

      if (this.mode === 'charSelect') {
        if (action === 'left') this.selectCharacter('boy');
        else if (action === 'right') this.selectCharacter('girl');
        else if (action === 'pause' || action === 'jump') this.startNewGame(this.currentStageIndex);
        return;
      }

      if (this.mode === 'ending') {
        if (action === 'pause' || action === 'jump') {
          AudioFX.play('select');
          this.setMode('title');
        }
        return;
      }

      if (this.mode === 'countdown' || this.mode === 'transform' || this.mode === 'dying') return;

      if (this.mode === 'stageSelect') {
        if (action === 'pause') {
          AudioFX.play('pause');
          this.setMode(this.stageSelectReturnMode);
        }
        return;
      }

      if (this.mode === 'cutin') {
        if (action === 'pause' || action === 'jump') {
          this.enterQuizBattle();
        }
        return;
      }

      if (this.mode === 'quiz_battle') {
        if (this.quiz.locked) return;
        const cur = this.quiz.selectedIdx;
        if (action === 'left') this.selectQuizChoice((cur + 3) % 4);
        else if (action === 'right') this.selectQuizChoice((cur + 1) % 4);
        else if (action === 'up') this.selectQuizChoice((cur + 2) % 4);
        else if (action === 'down') this.selectQuizChoice((cur + 2) % 4);
        else if (action === 'pause' || action === 'jump') this.submitQuizAnswer(cur);
        return;
      }

      if (action === 'pause') {
        if (this.mode === 'playing') {
          AudioFX.play('pause');
          this.setMode('paused');
        } else if (this.mode === 'paused') {
          AudioFX.play('pause');
          this.setMode('playing');
        } else if (this.mode === 'clear') {
          this.advanceAfterClear();
        } else if (this.mode === 'gameover') {
          this.startNewGame(this.currentStageIndex);
        }
      } else if (action === 'jump' && this.mode === 'clear') {
        this.advanceAfterClear();
      }
    },

    toggleDebug() {
      this.debugVisible = !this.debugVisible;
      ui.debugOverlay.classList.toggle('hidden', !this.debugVisible);
      ui.btnDebug.classList.toggle('active', this.debugVisible);
    },

    setMode(newMode) {
      this.mode = newMode;
      ui.body.classList.toggle('state-title', newMode === 'title');
      ui.body.classList.toggle('state-charselect', newMode === 'charSelect');
      ui.body.classList.toggle('state-stageselect', newMode === 'stageSelect');
      ui.body.classList.toggle('state-cutin', newMode === 'cutin');
      ui.body.classList.toggle('state-quiz-battle', newMode === 'quiz_battle');
      ui.body.classList.toggle('state-ending', newMode === 'ending');
      ui.overlayTitle.classList.toggle('hidden', newMode !== 'title');
      ui.overlayCharSelect.classList.toggle('hidden', newMode !== 'charSelect');
      ui.overlayStageSelect.classList.toggle('hidden', newMode !== 'stageSelect');
      if (ui.overlayCountdown) ui.overlayCountdown.classList.toggle('hidden', newMode !== 'countdown');
      if (ui.overlayTransform) ui.overlayTransform.classList.toggle('hidden', newMode !== 'transform');
      if (ui.overlayEnding) ui.overlayEnding.classList.toggle('hidden', newMode !== 'ending');
      if (ui.overlayCutin) ui.overlayCutin.classList.toggle('hidden', newMode !== 'cutin');
      ui.overlayQuiz.classList.toggle('hidden', newMode !== 'quiz_battle');
      ui.overlayPause.classList.toggle('hidden', newMode !== 'paused');
      ui.overlayClear.classList.toggle('hidden', newMode !== 'clear');
      ui.overlayGameover.classList.toggle('hidden', newMode !== 'gameover');
      ui.btnPause.classList.toggle('hidden', newMode !== 'playing' && newMode !== 'paused');
      ui.btnSound.textContent = AudioFX.enabled ? '音 ON' : '音 OFF';

      if (newMode === 'charSelect') {
        this.updateCharSelectUI();
      } else if (newMode === 'stageSelect') {
        this._refreshStageSelectHighlight();
      } else if (newMode === 'paused') {
        ui.pauseStageLabel.textContent = `STAGE ${this.stage.id}: ${this.stage.name}`;
      } else if (newMode === 'clear') {
        const isFinal = this.currentStageIndex === STAGES.length - 1;
        ui.clearKicker.textContent = isFinal ? 'ALL STAGES CLEAR!' : `STAGE ${this.stage.id} CLEAR!`;
        ui.clearTitle.textContent = isFinal ? '全ステージ制覇！' : `${this.stage.name} クリア！`;
        ui.btnClearNext.textContent = isFinal ? 'はじめから' : 'つぎのステージへ';
        ui.clearSummary.textContent = `${CONFIG.CHARACTERS[this.selectedChar].name} | コイン ${this.collectedCoins}/${this.stage.coins.length} | SCORE ${this.score}`;
      } else if (newMode === 'gameover') {
        ui.gameoverSummary.textContent = `STAGE ${this.stage.id} ${this.stage.name} | SCORE ${this.score}`;
      }
    },

    loadStage(stageIndex, resetWeapon = false) {
      if (this.quiz.timerId) {
        clearTimeout(this.quiz.timerId);
        this.quiz.timerId = null;
      }
      if (this.quiz.cutinTimerId) {
        clearTimeout(this.quiz.cutinTimerId);
        this.quiz.cutinTimerId = null;
      }
      if (this.countdownTimerId) { clearTimeout(this.countdownTimerId); this.countdownTimerId = null; }
      if (this.transformTimerId) { clearTimeout(this.transformTimerId); this.transformTimerId = null; }
      if (this.autoClearTimerId) { clearTimeout(this.autoClearTimerId); this.autoClearTimerId = null; }
      if (ui.overlayAutoClear) ui.overlayAutoClear.classList.add('hidden');
      AudioFX.stopSpeech();
      this.stage = buildStageInstance(stageIndex);
      this.collectedCoins = 0;
      this.projectiles = [];
      this.particles = [];
      this.popups = [];
      this.hitstopTimer = 0;
      this.shakeTimer = 0;

      const prevWeapon = this.player ? this.player.weaponIndex : 0;
      this.player = {
        charId: this.selectedChar,
        weaponIndex: resetWeapon ? 0 : prevWeapon,
        x: this.stage.spawn.x,
        y: this.stage.spawn.y,
        w: 14,
        h: 24,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: false,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        attackTimer: 0,
        attackCooldown: 0,
        activeMeleeWeapon: null,
        meleeHitSet: new Set(),
        invincibleTimer: 0,
        starTimer: 0,
        isTransformed: false,
        hp: CONFIG.PHYSICS.MAX_HP,
        maxHp: CONFIG.PHYSICS.MAX_HP,
        animTime: 0,
        wasGrounded: false,
      };
      this.camera.x = 0;
      this.camera.y = 0;
      this.activeArena = null;
      this.goArrowTimer = 0;
      this.damagePopups = [];
      this.enemyProjectiles = [];
    },

    respawnAtCheckpointOrStart() {
      const p = this.player;
      const cp = this.stage.checkpoint;
      const rx = cp && cp.reached ? cp.x : this.stage.spawn.x;
      const ry = cp && cp.reached ? cp.y : this.stage.spawn.y;
      p.x = rx;
      p.y = ry;
      p.vx = 0;
      p.vy = 0;
      p.facing = 1;
      p.grounded = true;
      p.attackTimer = 0;
      p.hp = p.maxHp;
      p.invincibleTimer = 0.65; // 復活後の短い点滅猶予（ダメージモーションは出さない）
      p.starTimer = 0;
      p.isTransformed = false;
      this.projectiles = [];
      if (this.activeArena) {
        this.activeArena.active = false;
        this.activeArena.waveIndex = -1;
        this.activeArena = null;
      }
      this.camera.x = Math.max(0, Math.min(this.stage.width - CONFIG.VIRTUAL_WIDTH, rx - CONFIG.VIRTUAL_WIDTH / 2));
      this.spawnPopup(rx + 7, ry - 8, cp && cp.reached ? 'CP復帰' : '再スタート', '#ffe28a');
    },

    getCurrentWeapon() {
      const charDef = CONFIG.CHARACTERS[this.player.charId];
      return charDef.weapons[this.player.weaponIndex] || charDef.weapons[0];
    },

    spawnParticles(x, y, color, count = 6, speed = 75) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const mag = speed * (0.45 + Math.random() * 0.75);
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 25,
          life: 0.25 + Math.random() * 0.2,
          maxLife: 0.45,
          color,
          size: Math.random() > 0.5 ? 2 : 3,
        });
      }
    },

    spawnDamagePopup(x, y, dmg, style = 'normal') {
      const dir = Math.random() < 0.5 ? -1 : 1;
      const isSuper = style === 'super';
      const isWeapon = style === 'weapon';
      this.damagePopups.push({
        x,
        y,
        text: String(dmg),
        vx: dir * (28 + Math.random() * 34),
        vy: isSuper ? -155 : (isWeapon ? -135 : -118),
        life: 0.72,
        maxLife: 0.72,
        color: isSuper ? '#ffae33' : (isWeapon ? '#ffe066' : '#ffffff'),
        size: isSuper ? 13 : (isWeapon ? 11 : 9),
      });
    },

    spawnPopup(x, y, text, color = '#ffe28a') {
      this.popups.push({ x, y, text, color, life: 0.75, maxLife: 0.75 });
    },

    triggerShake(duration = 0.12, strength = 2.5) {
      this.shakeTimer = Math.max(this.shakeTimer, duration);
      this.shakeStrength = Math.max(this.shakeStrength, strength);
    },

    loop(now) {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      const dt = Math.min(CONFIG.MAX_FRAME_DT, Math.max(0, rawDt));

      if (rawDt > 0) {
        const instFps = Math.min(120, 1 / rawDt);
        this.fpsSmooth = this.fpsSmooth * 0.9 + instFps * 0.1;
      }

      if (this.mode === 'playing') {
        this.accumulator += dt;
        while (this.accumulator >= CONFIG.FIXED_DT) {
          this.step(CONFIG.FIXED_DT);
          this.accumulator -= CONFIG.FIXED_DT;
        }
      } else {
        this.time += dt;
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.goArrowTimer > 0) this.goArrowTimer = Math.max(0, this.goArrowTimer - dt);
        if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
          this.camera.x = Math.sin(this.time * 0.16) * 80 + 90;
        } else if (this.mode === 'dying') {
          this.dyingTimer += dt;
          const p = this.player;
          if (this.dyingTimer >= 0.22 && !this.dyingHopped) {
            this.dyingHopped = true;
            p.vy = -265;
          }
          if (this.dyingHopped) {
            p.vy += 760 * dt;
            p.y += p.vy * dt; // 床の当たり判定を無視して画面下へ落下
          }
          if (this.dyingTimer >= 1.5) {
            this.finishDeathSequence();
          }
        } else if (this.mode === 'transform') {
          for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.life -= dt;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            if (pt.life <= 0) this.particles.splice(i, 1);
          }
        } else if (this.mode === 'ending') {
          this.renderEndingScene();
        } else if (this.mode === 'quiz_battle') {
          const qz = this.quiz;
          if (qz.playerAttackAnim > 0) qz.playerAttackAnim = Math.max(0, qz.playerAttackAnim - dt);
          if (qz.playerHurtAnim > 0) qz.playerHurtAnim = Math.max(0, qz.playerHurtAnim - dt);
          if (qz.bossHitAnim > 0) qz.bossHitAnim = Math.max(0, qz.bossHitAnim - dt);
          if (qz.bossAttackAnim > 0) qz.bossAttackAnim = Math.max(0, qz.bossAttackAnim - dt);
          if (qz.arenaShake > 0) qz.arenaShake = Math.max(0, qz.arenaShake - dt);
          if (!qz.locked) {
            qz.timeLeft = Math.max(0, qz.timeLeft - dt);
            this.updateQuizTimerUI();
            if (qz.timeLeft <= 0) {
              this.submitQuizAnswer(-1); // 時間切れダメージ
            }
          }
          for (let i = qz.particles.length - 1; i >= 0; i--) {
            const pt = qz.particles[i];
            pt.life -= dt;
            pt.vy += 200 * dt;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            if (pt.life <= 0) qz.particles.splice(i, 1);
          }
          this.renderBattleArena();
        }
        AudioFX.updateInvincibleBGM(dt, false);
        if (this.mode === 'charSelect') this.renderCharPreviews();
      }

      this.render();
      if (this.debugVisible) this.renderDebug();

      requestAnimationFrame((t) => this.loop(t));
    },

    renderCharPreviews() {
      const drawOne = (cv, charId) => {
        if (!cv) return;
        const c = cv.getContext('2d');
        c.imageSmoothingEnabled = false;
        c.clearRect(0, 0, cv.width, cv.height);
        drawCharacterSprite(c, charId, {
          x: cv.width / 2, y: cv.height - 2, facing: 1, grounded: true,
          vx: this.selectedChar === charId ? 80 : 0,
          animTime: this.time * 1.1, scale: 0.68, time: this.time,
        });
      };
      drawOne(ui.previewBoy, 'boy');
      drawOne(ui.previewGirl, 'girl');
    },

    step(dt) {
      Input.update();
      this.time += dt;

      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.goArrowTimer > 0) this.goArrowTimer = Math.max(0, this.goArrowTimer - dt);

      const p = this.player;
      AudioFX.updateInvincibleBGM(dt, p.starTimer > 0);

      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
        return;
      }

      const P = CONFIG.PHYSICS;
      if (p.coyoteTimer > 0) p.coyoteTimer -= dt;
      if (p.jumpBufferTimer > 0) p.jumpBufferTimer -= dt;
      if (p.attackTimer > 0) p.attackTimer -= dt;
      if (p.attackCooldown > 0) p.attackCooldown -= dt;
      if (p.invincibleTimer > 0) p.invincibleTimer -= dt;
      if (p.starTimer > 0) {
        p.starTimer = Math.max(0, p.starTimer - dt);
        if (p.starTimer <= 0) {
          p.isTransformed = false;
          this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, p.charId === 'boy' ? '#ffe066' : '#ff9ee0', 10, 75);
        }
      }

      const moveDir = (Input.down('right') ? 1 : 0) - (Input.down('left') ? 1 : 0);
      if (moveDir !== 0) p.facing = moveDir;

      if (Input.pressed('action') && p.attackCooldown <= 0) this.fireWeapon();

      const speedMult = p.starTimer > 0 ? 1.18 : 1.0;
      const targetSpeed = moveDir * (p.attackTimer > 0 && p.activeMeleeWeapon ? P.DASH_SPEED : P.MOVE_SPEED) * speedMult;
      const accel = p.grounded
        ? (moveDir !== 0 ? P.GROUND_ACCEL : P.GROUND_DECEL)
        : (moveDir !== 0 ? P.AIR_ACCEL : P.AIR_DECEL);

      if (p.vx < targetSpeed) p.vx = Math.min(targetSpeed, p.vx + accel * dt);
      else if (p.vx > targetSpeed) p.vx = Math.max(targetSpeed, p.vx - accel * dt);

      if (Input.pressed('jump')) p.jumpBufferTimer = P.JUMP_BUFFER_TIME;
      if (p.jumpBufferTimer > 0 && (p.grounded || p.coyoteTimer > 0)) {
        p.vy = P.JUMP_VELOCITY;
        p.grounded = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        AudioFX.play('jump');
        this.spawnParticles(p.x + p.w / 2, p.y + p.h, '#eef4ff', 5, 55);
      }

      if (Input.released('jump') && p.vy < 0) p.vy *= P.JUMP_CUT_MULTIPLIER;

      p.vy = Math.min(P.MAX_FALL_SPEED, p.vy + P.GRAVITY * dt);

      p.x += p.vx * dt;
      p.x = Math.max(0, Math.min(this.stage.width - p.w, p.x));
      // 強制ロック戦闘エリアの左右の見えない壁
      if (this.activeArena) {
        p.x = Math.max(this.activeArena.leftX, Math.min(this.activeArena.rightX - p.w, p.x));
      }
      for (const s of this.stage.solids) {
        if (s.kind === 'platform') continue;
        if (this.aabb(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
          if (p.vx > 0) p.x = s.x - p.w;
          else if (p.vx < 0) p.x = s.x + s.w;
          p.vx = 0;
        }
      }
      // 閉じたシャッター扉の衝突
      for (const sh of this.stage.shutters) {
        if (sh.open && sh.openProgress > 0.7) continue;
        const currH = Math.round(sh.h * (1 - sh.openProgress));
        if (currH > 6 && this.aabb(p.x, p.y, p.w, p.h, sh.x, sh.y, sh.w, currH)) {
          if (p.vx > 0) p.x = sh.x - p.w;
          else if (p.vx < 0) p.x = sh.x + sh.w;
          p.vx = 0;
        }
      }
      // 壊せる壁（変身中なら体当たりで一撃粉砕！）
      for (const bw of this.stage.breakables) {
        if (bw.broken) continue;
        if (this.aabb(p.x, p.y, p.w, p.h, bw.x, bw.y, bw.w, bw.h)) {
          if (p.isTransformed && p.starTimer > 0) {
            this.damageBreakable(bw, bw.hp, true);
          } else {
            if (p.vx > 0) p.x = bw.x - p.w;
            else if (p.vx < 0) p.x = bw.x + bw.w;
            p.vx = 0;
          }
        }
      }
      // 空中ブロック（横からの衝突解決）
      for (const bl of this.stage.blocks) {
        if (bl.broken) continue;
        if (this.aabb(p.x, p.y, p.w, p.h, bl.x, bl.y, bl.w, bl.h)) {
          if (p.vx > 0) p.x = bl.x - p.w;
          else if (p.vx < 0) p.x = bl.x + bl.w;
          p.vx = 0;
        }
      }

      p.wasGrounded = p.grounded;
      const prevBottom = p.y + p.h;
      p.y += p.vy * dt;
      p.grounded = false;

      for (const s of this.stage.solids) {
        if (s.kind === 'platform') {
          if (p.vy >= 0 && prevBottom <= s.y + 8 && this.aabb(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
            p.y = s.y - p.h;
            p.vy = 0;
            p.grounded = true;
          }
        } else if (this.aabb(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
          if (p.vy >= 0) {
            p.y = s.y - p.h;
            p.vy = 0;
            p.grounded = true;
          } else if (p.vy < 0) {
            p.y = s.y + s.h;
            p.vy = 0;
          }
        }
      }

      // 空中レンガ／？アイテムブロック（上から着地・下から頭で叩く！）
      for (const bl of this.stage.blocks) {
        if (bl.bumpAnim > 0) bl.bumpAnim = Math.max(0, bl.bumpAnim - dt);
        if (bl.broken) continue;
        if (!this.aabb(p.x, p.y, p.w, p.h, bl.x, bl.y, bl.w, bl.h)) continue;
        if (p.vy >= 0 && prevBottom <= bl.y + 10) {
          p.y = bl.y - p.h;
          p.vy = 0;
          p.grounded = true;
        } else if (p.vy < 0) {
          p.y = bl.y + bl.h;
          p.vy = 20; // 軽く下へバウンド
          this.hitBlockFromBelow(bl);
        }
      }

      if (p.grounded) {
        p.coyoteTimer = P.COYOTE_TIME;
        if (!p.wasGrounded) {
          AudioFX.play('land');
          this.spawnParticles(p.x + p.w / 2, p.y + p.h, '#d8cfb8', 4, 40);
        }
      }

      p.animTime += dt * (Math.abs(p.vx) > 8 && p.grounded ? Math.abs(p.vx) / 70 : 0.5);

      if (p.isTransformed && p.starTimer > 0 && Math.random() < 0.55) {
        const sparkCol = p.charId === 'boy'
          ? (Math.random() > 0.45 ? '#ffe033' : '#7ae7ff')
          : (Math.random() > 0.45 ? '#ff9ee0' : '#fff5a6');
        this.spawnParticles(p.x + (Math.random() - 0.1) * (p.w + 8), p.y + Math.random() * p.h, sparkCol, 1, 45);
      }

      // チェックポイント通過
      const cp = this.stage.checkpoint;
      if (cp && !cp.reached && this.aabb(p.x, p.y, p.w, p.h, cp.x - 10, cp.y - 16, 20, 64)) {
        cp.reached = true;
        AudioFX.play('checkpoint');
        this.spawnPopup(cp.x, cp.y - 14, 'CHECKPOINT!', '#8dff9a');
        this.spawnParticles(cp.x, cp.y + 8, '#8dff9a', 10, 80);
      }

      // 穴落下ミス（残機-1 → CPまたはステージ最初へ再開）
      if (p.y > CONFIG.STAGE_HEIGHT + 28) {
        this.loseLifeOrGameOver();
        return;
      }

      // コイン取得
      for (const c of this.stage.coins) {
        if (c.collected) continue;
        if (this.aabb(p.x - 2, p.y - 2, p.w + 4, p.h + 4, c.x - 6, c.y - 6, 12, 12)) {
          c.collected = true;
          this.collectedCoins += 1;
          this.score += 100;
          AudioFX.play('coin');
          this.spawnParticles(c.x, c.y, '#ffe985', 6, 65);
        }
      }

      this.updateItems();
      this.updateProjectiles(dt);
      this.updateEnemyProjectiles(dt);
      this.updateSprings(dt);
      this.updateArenas();

      // 小ボス接近判定 → 4択クイズバトル開始
      const mb = this.stage.miniBoss;
      if (mb && !mb.defeated) {
        mb.phase += dt * 5;
        if (mb.hitFlash > 0) mb.hitFlash -= dt;
        const dist = Math.abs((p.x + p.w / 2) - (mb.x + mb.w / 2));
        if (dist < 115 && Math.abs(p.y - mb.y) < 120) {
          this.startQuizBattle();
          return;
        }
      }

      let meleeBox = null;
      if (p.attackTimer > 0 && p.activeMeleeWeapon) {
        meleeBox = p.activeMeleeWeapon === 'stick'
          ? { x: p.facing === 1 ? p.x + p.w - 2 : p.x - 26, y: p.y + 2, w: 28, h: p.h - 2 }
          : { x: p.facing === 1 ? p.x + p.w - 6 : p.x - 32, y: p.y - 12, w: 38, h: p.h + 12 };
      }

      this.updateSwitchesAndShutters(dt, meleeBox);
      this.updateBreakables(dt, meleeBox);

      this.updateEnemies(dt, prevBottom, meleeBox);

      // ゴール判定（中ボスが残っている場合はブロックしてヒント表示）
      const g = this.stage.goal;
      if (this.aabb(p.x, p.y, p.w, p.h, g.x, g.y, g.w, g.h)) {
        const aliveBoss = this.stage.enemies.find((e) => e.boss && e.alive);
        if (aliveBoss) {
          this.spawnPopup(g.x + g.w / 2, g.y - 8, '中ボスを倒そう!', '#ff8598');
        } else {
          this.score += 500 + this.stage.id * 100;
          AudioFX.updateInvincibleBGM(0, false);
          AudioFX.play('clear');
          this.spawnParticles(g.x + g.w / 2, g.y + 18, '#ffe28a', 14, 110);
          if (this.currentStageIndex >= STAGES.length - 1) {
            this.showEnding();
          } else {
            this.setMode('clear');
          }
          return;
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        pt.vy += 260 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life -= dt;
        pop.y -= 28 * dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }
      for (let i = this.damagePopups.length - 1; i >= 0; i--) {
        const dp = this.damagePopups[i];
        dp.life -= dt;
        dp.vy += 360 * dt;
        dp.x += dp.vx * dt;
        dp.y += dp.vy * dt;
        if (dp.life <= 0) this.damagePopups.splice(i, 1);
      }

      const lookAhead = p.facing * 36;
      const targetCamX = this.activeArena
        ? Math.max(0, Math.min(this.stage.width - CONFIG.VIRTUAL_WIDTH, this.activeArena.leftX))
        : (p.x + p.w / 2 + lookAhead - CONFIG.VIRTUAL_WIDTH / 2);
      const clampedCamX = Math.max(0, Math.min(this.stage.width - CONFIG.VIRTUAL_WIDTH, targetCamX));
      this.camera.x += (clampedCamX - this.camera.x) * Math.min(1, dt * 8.5);
      this.camera.y += (0 - this.camera.y) * Math.min(1, dt * 8.5);
    },

    /* =================================================================
       新ギミック4種の更新ロジック
       ================================================================= */
    updateArenas() {
      const p = this.player;
      for (const ar of this.stage.arenas) {
        if (ar.cleared) continue;
        if (!ar.active) {
          if (p.x + p.w / 2 >= ar.triggerX) {
            ar.active = true;
            this.activeArena = ar;
            ar.waveIndex = 0;
            this.spawnArenaWave(ar);
            AudioFX.play('arenaLock');
            this.triggerShake(0.18, 3.0);
            this.spawnPopup(p.x + p.w / 2, p.y - 16, `${ar.label} 開始!`, '#ff6b7a');
          }
          continue;
        }
        // 現在のウェーブ敵が全滅したら次ウェーブへ
        const remaining = ar.waveEnemies.filter((e) => e.alive).length;
        if (remaining === 0) {
          ar.waveIndex += 1;
          if (ar.waveIndex < ar.waves.length) {
            this.spawnArenaWave(ar);
            AudioFX.play('item');
            this.spawnPopup((ar.leftX + ar.rightX) / 2, 118, `WAVE ${ar.waveIndex + 1} / ${ar.waves.length}!`, '#ffe066');
          } else {
            ar.cleared = true;
            ar.active = false;
            this.activeArena = null;
            this.goArrowTimer = 4.0;
            AudioFX.play('clear');
            this.spawnPopup((ar.leftX + ar.rightX) / 2, 112, 'LOCK RELEASE! GO >>', '#78ffaa');
          }
        }
      }
    },

    spawnArenaWave(arena) {
      const waveDef = arena.waves[arena.waveIndex] || [];
      arena.waveEnemies = [];
      const p = this.player;
      waveDef.forEach(([kind, _x, gy, minX, maxX, phase], idx) => {
        // プレイヤーと被らないよう、必ずアリーナ画面外（左外 or 右外）から登場させる
        const distLeft = Math.abs(p.x - arena.leftX);
        const distRight = Math.abs(p.x - arena.rightX);
        const spawnRight = idx % 2 === 0 ? (distRight >= distLeft) : (distRight < distLeft);
        const spawnX = spawnRight
          ? arena.rightX + 20 + idx * 18
          : arena.leftX - 36 - idx * 18;
        const enemy = createAnimalEnemy(kind, spawnX, gy, minX, maxX, phase);
        enemy.vx = spawnRight ? -Math.abs(enemy.vx) : Math.abs(enemy.vx);
        enemy.facing = enemy.vx >= 0 ? 1 : -1;
        this.stage.enemies.push(enemy);
        arena.waveEnemies.push(enemy);
      });
    },

    hitBlockFromBelow(bl) {
      if (bl.kind === 'brick') {
        bl.broken = true;
        AudioFX.play('breakWall');
        this.triggerShake(0.10, 2.2);
        this.spawnParticles(bl.x + bl.w / 2, bl.y + bl.h / 2, '#c87544', 10, 105);
        return;
      }
      if (bl.used) {
        AudioFX.play('guard');
        return;
      }
      bl.used = true;
      bl.bumpAnim = 0.22;
      if (bl.drop === 'coin' || !bl.drop) {
        this.collectedCoins += 1;
        this.score += 100;
        AudioFX.play('coin');
        this.spawnParticles(bl.x + bl.w / 2, bl.y - 4, '#ffe066', 8, 70);
      } else {
        AudioFX.play('item');
        this.stage.items.push({
          kind: bl.drop,
          x: bl.x + bl.w / 2,
          y: bl.y - 12, // ブロック上に飛び乗って確実に取れる高さ
          collected: false,
          phase: 0,
        });
        this.spawnParticles(bl.x + bl.w / 2, bl.y - 8, '#fff5a6', 10, 80);
      }
    },

    updateEnemyProjectiles(dt) {
      const p = this.player;
      for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = this.enemyProjectiles[i];
        ep.life -= dt;
        ep.vy += ep.gravity * dt;
        ep.x += ep.vx * dt;
        ep.y += ep.vy * dt;

        // 地面に当たったら消える
        let hitGround = false;
        for (const s of this.stage.solids) {
          if (s.kind === 'platform') continue;
          if (this.aabb(ep.x - ep.r, ep.y - ep.r, ep.r * 2, ep.r * 2, s.x, s.y, s.w, s.h)) {
            hitGround = true;
            this.spawnParticles(ep.x, ep.y, ep.color, 4, 40);
            break;
          }
        }
        // プレイヤーにヒット
        if (!hitGround && this.aabb(p.x, p.y, p.w, p.h, ep.x - ep.r, ep.y - ep.r, ep.r * 2, ep.r * 2)) {
          if (!p.isTransformed && p.starTimer <= 0) {
            this.damagePlayer();
          }
          this.spawnParticles(ep.x, ep.y, ep.color, 5, 50);
          this.enemyProjectiles.splice(i, 1);
          continue;
        }
        if (hitGround || ep.life <= 0 || ep.y > CONFIG.STAGE_HEIGHT + 20) {
          this.enemyProjectiles.splice(i, 1);
        }
      }
    },

    updateSprings(dt) {
      const p = this.player;
      for (const sp of this.stage.springs) {
        if (sp.anim > 0) sp.anim = Math.max(0, sp.anim - dt);
        if (p.vy >= 0 && this.aabb(p.x, p.y + p.h - 6, p.w, 8, sp.x, sp.y - 2, sp.w, sp.h + 4)) {
          p.vy = sp.power || -485;
          p.grounded = false;
          p.coyoteTimer = 0;
          sp.anim = 0.28;
          AudioFX.play('spring');
          this.spawnParticles(sp.x + sp.w / 2, sp.y, '#ffe066', 8, 75);
        }
      }
    },

    updateSwitchesAndShutters(dt, meleeBox) {
      const p = this.player;
      for (const sw of this.stage.switches) {
        if (!sw.pressed) {
          const stepped = this.aabb(p.x, p.y + p.h - 6, p.w, 8, sw.x - 2, sw.y - 4, sw.w + 4, sw.h + 6);
          const hitByMelee = meleeBox && this.aabb(meleeBox.x, meleeBox.y, meleeBox.w, meleeBox.h, sw.x, sw.y, sw.w, sw.h);
          if (stepped || hitByMelee) {
            sw.pressed = true;
            AudioFX.play('switch');
            this.triggerShake(0.16, 2.8);
            this.spawnParticles(sw.x + sw.w / 2, sw.y, sw.color, 12, 85);
            this.spawnPopup(sw.x + sw.w / 2, sw.y - 12, 'スイッチON! 扉オープン!', sw.color);
            for (const sh of this.stage.shutters) {
              if (sh.linkId === sw.id) sh.open = true;
            }
          }
        }
      }
      for (const sh of this.stage.shutters) {
        if (sh.open && sh.openProgress < 1) {
          sh.openProgress = Math.min(1, sh.openProgress + dt * 1.6);
        }
      }
    },

    updateBreakables(dt, meleeBox) {
      const p = this.player;
      for (const bw of this.stage.breakables) {
        if (bw.broken) continue;
        if (bw.hitFlash > 0) bw.hitFlash = Math.max(0, bw.hitFlash - dt);

        if (meleeBox && !p.meleeHitSet.has(bw) && this.aabb(meleeBox.x, meleeBox.y, meleeBox.w, meleeBox.h, bw.x, bw.y, bw.w, bw.h)) {
          p.meleeHitSet.add(bw);
          const dmg = p.isTransformed ? bw.hp : 1;
          this.damageBreakable(bw, dmg, p.isTransformed);
        }
      }
    },

    damageBreakable(bw, dmg, superBreak = false) {
      if (bw.broken) return;
      bw.hp -= dmg;
      bw.hitFlash = 0.14;
      if (bw.hp <= 0) {
        bw.broken = true;
        this.score += superBreak ? 300 : 150;
        AudioFX.play('breakWall');
        this.triggerShake(superBreak ? 0.22 : 0.14, superBreak ? 4.0 : 2.5);
        this.hitstopTimer = superBreak ? 0.04 : 0.025;
        this.spawnParticles(bw.x + bw.w / 2, bw.y + bw.h / 2, '#d4a373', superBreak ? 18 : 12, 125);
        // ボーナスアイテムを出現
        if (bw.drop === 'coin') {
          for (let i = -1; i <= 1; i++) {
            this.stage.coins.push({ x: bw.x + bw.w / 2 + i * 18, y: bw.y + bw.h - 24, collected: false, phase: i });
          }
          this.spawnPopup(bw.x + bw.w / 2, bw.y - 6, 'BONUS COINS!', '#ffe066');
        } else if (bw.drop) {
          this.stage.items.push({ kind: bw.drop, x: bw.x + bw.w / 2, y: bw.y + bw.h - 22, collected: false, phase: 0 });
          this.spawnPopup(bw.x + bw.w / 2, bw.y - 6, superBreak ? '粉砕! BONUS!' : '破壊!', '#ffe066');
        }
      } else {
        AudioFX.play('enemyHit');
        this.spawnParticles(bw.x + bw.w / 2, bw.y + bw.h / 2, '#e6ccb2', 5, 65);
      }
    },

    /* =================================================================
       小ボス カットイン（'cutin'）→ 専用バトル画面（'quiz_battle'）
       ================================================================= */
    pickQuizQuestions(count = 5) {
      return QuizGen.generateSet(count, this.stage ? this.stage.id : 1);
    },

    spawnBattleParticles(x, y, color, count = 12, speed = 90) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const mag = speed * (0.45 + Math.random() * 0.7);
        this.quiz.particles.push({
          x, y, vx: Math.cos(ang) * mag, vy: Math.sin(ang) * mag - 24,
          life: 0.35 + Math.random() * 0.25, maxLife: 0.6,
          color, size: Math.random() > 0.5 ? 2 : 3,
        });
      }
    },

    startQuizBattle() {
      const p = this.player;
      const mb = this.stage.miniBoss;
      p.vx = 0;
      p.vy = 0;
      p.facing = 1;
      mb.hp = mb.maxHp;

      if (this.quiz.timerId) { clearTimeout(this.quiz.timerId); this.quiz.timerId = null; }
      if (this.quiz.cutinTimerId) { clearTimeout(this.quiz.cutinTimerId); this.quiz.cutinTimerId = null; }

      // カットイン表示
      if (ui.cutinBossName) ui.cutinBossName.textContent = mb.name;
      if (ui.cutinBossLine) ui.cutinBossLine.textContent = mb.line || '「クイズで勝負だ！」';
      AudioFX.play('quizStart');
      this.setMode('cutin');

      // 1.8秒後に自動で専用バトル画面へ（タップ/Enterで即スキップ可）
      this.quiz.cutinTimerId = setTimeout(() => {
        this.quiz.cutinTimerId = null;
        if (this.mode === 'cutin') this.enterQuizBattle();
      }, 1800);
    },

    enterQuizBattle() {
      if (this.quiz.cutinTimerId) {
        clearTimeout(this.quiz.cutinTimerId);
        this.quiz.cutinTimerId = null;
      }
      const mb = this.stage.miniBoss;
      mb.hp = mb.maxHp;
      this.quiz.questions = this.pickQuizQuestions(5);
      this.quiz.qIndex = 0;
      this.quiz.selectedIdx = 0;
      this.quiz.locked = false;
      this.quiz.playerAttackAnim = 0;
      this.quiz.playerHurtAnim = 0;
      this.quiz.bossHitAnim = 0;
      this.quiz.bossAttackAnim = 0;
      this.quiz.arenaShake = 0;
      this.quiz.particles = [];

      if (ui.battlePlayerName) {
        ui.battlePlayerName.textContent = CONFIG.CHARACTERS[this.selectedChar].name;
      }
      this.setMode('quiz_battle');
      this.renderQuizQuestion();
      this.renderBattleArena();
    },

    selectQuizChoice(idx) {
      this.quiz.selectedIdx = idx;
      ui.quizChoices.forEach((btn, i) => {
        btn.classList.toggle('selected', i === idx);
      });
    },

    updateBattleHUD() {
      const mb = this.stage.miniBoss;
      const p = this.player;
      ui.quizBossName.textContent = `${mb.name}`;
      if (ui.battleBossBar) {
        ui.battleBossBar.style.width = `${Math.max(0, (mb.hp / mb.maxHp) * 100)}%`;
      }
      ui.quizPlayerHp.textContent = '♥'.repeat(Math.max(0, p.hp)) + '♡'.repeat(Math.max(0, p.maxHp - p.hp));
    },

    updateQuizTimerUI() {
      const qz = this.quiz;
      const ratio = Math.max(0, Math.min(1, qz.timeLeft / qz.timeLimit));
      if (ui.quizTimerBar) {
        ui.quizTimerBar.style.width = `${(ratio * 100).toFixed(1)}%`;
        ui.quizTimerBar.classList.toggle('warn', qz.timeLeft <= 5 && qz.timeLeft > 3);
        ui.quizTimerBar.classList.toggle('danger', qz.timeLeft <= 3);
      }
      if (ui.quizTimerText) {
        ui.quizTimerText.textContent = `${qz.timeLeft.toFixed(1)}s`;
        ui.quizTimerText.classList.toggle('warn', qz.timeLeft <= 5 && qz.timeLeft > 3);
        ui.quizTimerText.classList.toggle('danger', qz.timeLeft <= 3);
      }
    },

    renderQuizQuestion() {
      const q = this.quiz.questions[this.quiz.qIndex];
      if (!q) return;

      this.quiz.timeLeft = this.quiz.timeLimit;
      this.updateQuizTimerUI();
      this.updateBattleHUD();
      ui.quizProgress.textContent = `${this.quiz.qIndex + 1} / ${this.quiz.questions.length}問`;
      ui.quizCategory.textContent = q.category;
      ui.quizQuestion.textContent = q.question;
      ui.quizFeedback.textContent = '';

      if (ui.btnQuizSpeak) {
        ui.btnQuizSpeak.classList.toggle('hidden', !q.speakText);
      }
      if (q.speakText) AudioFX.speakEnglish(q.speakText);
      else AudioFX.stopSpeech();

      ui.quizChoices.forEach((btn, i) => {
        btn.classList.remove('correct', 'wrong');
        btn.classList.toggle('selected', i === this.quiz.selectedIdx);
        btn.querySelector('.quiz-choice-text').textContent = q.choices[i] || '';
      });
    },

    renderBattleArena() {
      const bc = ui.battleCanvas;
      if (!bc) return;
      const bctx = bc.getContext('2d');
      const W = bc.width;
      const H = bc.height;
      bctx.imageSmoothingEnabled = false;

      const qz = this.quiz;
      const shakeX = qz.arenaShake > 0 ? Math.round((Math.random() - 0.5) * 8) : 0;
      const shakeY = qz.arenaShake > 0 ? Math.round((Math.random() - 0.5) * 5) : 0;

      // 背景（ステージテーマに応じたバトル背景）
      const t = this.stage.theme;
      const bg = bctx.createLinearGradient(0, 0, 0, H);
      if (t === 'meadow' || t === 'river') {
        bg.addColorStop(0, '#2e7ec7'); bg.addColorStop(1, '#9be0ff');
      } else if (t === 'forest') {
        bg.addColorStop(0, '#102920'); bg.addColorStop(1, '#366b47');
      } else if (t === 'summit' || t === 'mountain') {
        bg.addColorStop(0, '#0d1024'); bg.addColorStop(1, '#2b335c');
      } else {
        bg.addColorStop(0, '#21274f'); bg.addColorStop(1, '#b87669');
      }
      bctx.fillStyle = bg;
      bctx.fillRect(0, 0, W, H);

      bctx.save();
      bctx.translate(shakeX, shakeY);

      // 地面
      bctx.fillStyle = t === 'meadow' || t === 'river' ? '#3d8f4f' : (t === 'forest' ? '#245233' : '#3a4159');
      bctx.fillRect(0, 82, W, H - 82);
      bctx.fillStyle = 'rgba(255,255,255,0.28)';
      bctx.fillRect(0, 82, W, 2);

      // 自キャラ（左）
      const pLunge = qz.playerAttackAnim > 0 ? Math.sin((qz.playerAttackAnim / 0.35) * Math.PI) * 78 : 0;
      const pRecoil = qz.playerHurtAnim > 0 ? -Math.sin((qz.playerHurtAnim / 0.35) * Math.PI) * 14 : 0;
      const px = Math.round(118 + pLunge + pRecoil);
      const py = 86;
      const pHide = qz.playerHurtAnim > 0 && Math.floor(this.time * 24) % 2 === 0;
      if (!pHide) {
        drawCharacterSprite(bctx, this.player.charId, {
          x: px, y: py, facing: 1, grounded: true,
          vx: qz.playerAttackAnim > 0 ? 120 : 0,
          animTime: this.time * 1.2,
          attacking: qz.playerAttackAnim > 0,
          attackProgress: qz.playerAttackAnim > 0 ? (1 - qz.playerAttackAnim / 0.35) : 0,
          hurting: qz.playerHurtAnim > 0,
          scale: 1.38, time: this.time,
        });
      }

      // 小ボス（右）
      const mb = this.stage.miniBoss;
      if (mb && !mb.defeated) {
        const bLunge = qz.bossAttackAnim > 0 ? -Math.sin((qz.bossAttackAnim / 0.35) * Math.PI) * 78 : 0;
        const bRecoil = qz.bossHitAnim > 0 ? Math.sin((qz.bossHitAnim / 0.35) * Math.PI) * 14 : 0;
        const bx = Math.round(356 + bLunge + bRecoil);
        const by = 86 + Math.round(Math.sin(this.time * 5) * 2);
        const flash = qz.bossHitAnim > 0 && Math.floor(this.time * 24) % 2 === 0;

        bctx.save();
        bctx.translate(bx, by);
        bctx.scale(-1.95, 1.95);
        // 足元影
        bctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        bctx.fillRect(-12, -2, 24, 3);
        const bodyCol = flash ? '#fff'
          : mb.kind === 'mouse' ? '#8c8f99'
          : mb.kind === 'dog' ? '#d98a3b'
          : mb.kind === 'pigeon' ? '#8c9fb5'
          : mb.kind === 'crow' ? '#252638'
          : mb.kind === 'tanuki' ? '#8a6244'
          : mb.kind === 'wolf' ? '#566485'
          : mb.kind === 'boar' ? '#63382c'
          : mb.kind === 'bossBear' ? '#3d1e29'
          : '#5e3926';
        // しっぽ / 翼
        if (mb.kind === 'mouse') {
          bctx.fillStyle = '#e098a8';
          bctx.fillRect(-16, -7, 6, 2);
          bctx.fillRect(-18, -9, 3, 2);
        } else if (mb.kind === 'pigeon' || mb.kind === 'crow') {
          bctx.fillStyle = mb.kind === 'crow' ? '#383a52' : '#5c6b7e';
          bctx.fillRect(-4, Math.sin(this.time * 8) > 0 ? -24 : -14, 12, 6);
        } else {
          bctx.fillStyle = '#3b291c';
          bctx.fillRect(-15, -10, 5, 4);
        }
        // 胴体
        bctx.fillStyle = bodyCol;
        bctx.fillRect(-11, -18, 22, 15);
        // 脚
        bctx.fillStyle = '#2d2836';
        bctx.fillRect(-9, -4, 4, 4);
        bctx.fillRect(4, -4, 4, 4);
        // 頭・鼻先・耳
        bctx.fillStyle = bodyCol;
        bctx.fillRect(3, -24, 11, 10);
        bctx.fillRect(12, -20, 4, 5);
        if (mb.kind === 'mouse') {
          bctx.fillStyle = '#e098a8';
          bctx.fillRect(1, -28, 5, 5);
          bctx.fillRect(14, -18, 2, 2);
        } else if (mb.kind === 'boar') {
          bctx.fillStyle = '#fff6d6';
          bctx.fillRect(13, -15, 4, 3);
        } else if (mb.kind === 'bear' || mb.kind === 'bossBear') {
          bctx.fillStyle = bodyCol;
          bctx.fillRect(2, -27, 4, 4);
          bctx.fillRect(10, -27, 4, 4);
        } else {
          bctx.fillStyle = '#3b291c';
          bctx.fillRect(3, -28, 4, 5);
        }
        // 強敵の赤い目
        bctx.fillStyle = '#ff385c';
        bctx.fillRect(9, -21, 3, 3);
        // 金の王冠
        bctx.fillStyle = '#ffe066';
        bctx.fillRect(4, -30, 9, 3);
        bctx.fillRect(4, -33, 2, 3);
        bctx.fillRect(8, -34, 2, 4);
        bctx.fillRect(11, -33, 2, 3);
        bctx.restore();
      }

      // 斬撃・反撃パーティクル
      for (const pt of qz.particles) {
        bctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        bctx.fillStyle = pt.color;
        bctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      bctx.globalAlpha = 1;
      bctx.restore();
    },

    submitQuizAnswer(choiceIdx) {
      if (this.mode !== 'quiz_battle' || this.quiz.locked) return;
      const q = this.quiz.questions[this.quiz.qIndex];
      const mb = this.stage.miniBoss;
      const p = this.player;
      if (!q || !mb) return;

      this.quiz.locked = true;
      const isTimeout = choiceIdx < 0;
      const isCorrect = !isTimeout && choiceIdx === q.answer;

      ui.quizChoices.forEach((btn, i) => {
        btn.classList.remove('selected');
        if (i === q.answer) btn.classList.add('correct');
        else if (!isTimeout && i === choiceIdx && !isCorrect) btn.classList.add('wrong');
      });

      if (isCorrect) {
        AudioFX.play('correct');
        mb.hp = Math.max(0, mb.hp - 1);
        this.quiz.playerAttackAnim = 0.35;
        this.quiz.bossHitAnim = 0.35;
        this.quiz.arenaShake = 0.16;
        this.spawnBattleParticles(350, 56, '#ffe28a', 16, 110);
        this.updateBattleHUD();
        ui.quizFeedback.textContent = '〇 せいかい！ こうげきヒット！';
        if (q.speakText) AudioFX.speakEnglish(q.speakText);
      } else {
        AudioFX.play('wrong');
        p.hp = Math.max(0, p.hp - 1);
        this.quiz.bossAttackAnim = 0.35;
        this.quiz.playerHurtAnim = 0.35;
        this.quiz.arenaShake = 0.24;
        this.spawnBattleParticles(124, 56, '#ff6b7a', 14, 95);
        this.updateBattleHUD();
        ui.quizFeedback.textContent = isTimeout
          ? `⏰ 時間切れ！ 正解は「${q.choices[q.answer]}」`
          : `× ざんねん！ 正解は「${q.choices[q.answer]}」`;
      }

      const delay = isCorrect ? 850 : 1150;
      this.quiz.timerId = setTimeout(() => {
        this.quiz.timerId = null;
        if (this.mode !== 'quiz_battle') return;

        if (p.hp <= 0) {
          mb.hp = mb.maxHp;
          AudioFX.stopSpeech();
          this.setMode('playing');
          this.loseLifeOrGameOver();
          return;
        }

        this.quiz.qIndex += 1;
        if (this.quiz.qIndex >= this.quiz.questions.length) {
          // 5問終了＆ライフ1以上 → 小ボス撃破！50%/50%で変身アイテムか回復ハートをドロップして続行
          mb.defeated = true;
          this.score += 1000;
          AudioFX.stopSpeech();
          AudioFX.play('clear');
          this.quiz.arenaShake = 0.28;
          this.spawnBattleParticles(350, 54, '#ffe066', 24, 140);
          const roll = Math.random();
          const dropKind = roll < 0.20 ? 'invincible' : (roll < 0.45 ? 'heal' : 'coin');
          const dropLabel = dropKind === 'invincible' ? '変身スター' : (dropKind === 'heal' ? '回復ハート' : 'ボーナスコイン');
          ui.quizFeedback.textContent = `★ ${mb.name} 撃破！ ${dropLabel}！`;
          ui.quizQuestion.textContent = '勝利！ 先へ進もう！';

          this.quiz.timerId = setTimeout(() => {
            this.quiz.timerId = null;
            this.camera.y = 0;
            if (dropKind === 'coin') {
              for (let i = -1; i <= 1; i++) {
                this.stage.coins.push({ x: mb.x + mb.w / 2 + i * 18, y: mb.groundY - 22, collected: false, phase: i });
              }
            } else {
              this.stage.items.push({
                kind: dropKind,
                x: mb.x + mb.w / 2,
                y: mb.groundY - 22,
                collected: false,
                phase: 0,
              });
            }
            this.setMode('playing');
            this.goArrowTimer = 3.0;
            this.spawnPopup(mb.x + mb.w / 2, mb.groundY - 38, `${dropLabel}!`, dropKind === 'invincible' ? '#ffe066' : '#ff80ab');
          }, 1000);
        } else {
          this.quiz.selectedIdx = 0;
          this.quiz.locked = false;
          this.renderQuizQuestion();
        }
      }, delay);
    },

    fireWeapon() {
      const p = this.player;
      const w = this.getCurrentWeapon();
      p.attackTimer = w.duration;
      p.attackCooldown = w.cooldown;
      p.meleeHitSet.clear();
      const ox = p.x + p.w / 2 + p.facing * 10;
      const oy = p.y + p.h * 0.48;

      if (w.type === 'melee' || w.type === 'meleeWide') {
        p.activeMeleeWeapon = w.id;
        p.vx = p.facing * Math.max(Math.abs(p.vx), w.id === 'stick' ? 140 : 105);
        AudioFX.play(w.id);
        this.spawnParticles(ox, oy, w.color, 5, 60);
        return;
      }

      p.activeMeleeWeapon = null;
      if (w.type === 'slingshot') {
        AudioFX.play('slingshot');
        this.projectiles.push({ kind: 'slingshot', x: ox, y: oy, vx: p.facing * 290, vy: 0, w: 6, h: 6, damage: w.damage, life: 1.0, age: 0, hitMap: new Map() });
      } else if (w.type === 'boomerang') {
        if (this.projectiles.filter((pr) => pr.kind === 'boomerang').length >= 2) { p.attackCooldown = 0.08; return; }
        AudioFX.play('boomerang');
        this.projectiles.push({ kind: 'boomerang', x: ox, y: oy, vx: p.facing * 245, vy: 0, w: 10, h: 10, damage: w.damage, life: 2.2, age: 0, dir: p.facing, returning: false, hitMap: new Map() });
      } else if (w.type === 'bubble') {
        AudioFX.play('bubble');
        this.projectiles.push({ kind: 'bubble', x: ox, y: oy - 2, vx: p.facing * 128, vy: -8, baseY: oy - 2, w: 10, h: 10, damage: w.damage, life: 1.9, age: 0, hitMap: new Map() });
      } else if (w.type === 'marble') {
        AudioFX.play('marble');
        for (const a of [-0.24, 0, 0.24]) {
          this.projectiles.push({ kind: 'marble', x: ox, y: oy, vx: Math.cos(a) * 250 * p.facing, vy: Math.sin(a) * 250, w: 6, h: 6, damage: w.damage, life: 0.9, age: 0, hitMap: new Map() });
        }
      }
    },

    updateItems() {
      const p = this.player;
      for (const it of this.stage.items) {
        if (it.collected) continue;
        if (!this.aabb(p.x - 2, p.y - 2, p.w + 4, p.h + 4, it.x - 8, it.y - 8, 16, 16)) continue;
        it.collected = true;
        if (it.kind === 'weaponA') {
          p.weaponIndex = 1;
          AudioFX.play('item');
          this.spawnPopup(it.x, it.y - 8, `${this.getCurrentWeapon().name}!`, '#7cd6ff');
          this.spawnParticles(it.x, it.y, '#7cd6ff', 10, 80);
        } else if (it.kind === 'weaponB') {
          p.weaponIndex = 2;
          AudioFX.play('item');
          this.spawnPopup(it.x, it.y - 8, `${this.getCurrentWeapon().name}!`, '#a0ffbf');
          this.spawnParticles(it.x, it.y, '#a0ffbf', 10, 80);
        } else if (it.kind === 'invincible') {
          // 変身演出（state: 'transform'、約0.8秒停止→10秒無敵モード）
          if (this.transformTimerId) clearTimeout(this.transformTimerId);
          p.vx = 0;
          if (ui.transformLabel) {
            ui.transformLabel.textContent = p.charId === 'boy' ? 'DOCTOR YELLOW!' : 'STAR MAGIC!';
          }
          AudioFX.play('transform');
          this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, p.charId === 'boy' ? '#ffe066' : '#ff9ee0', 22, 130);
          this.setMode('transform');
          this.transformTimerId = setTimeout(() => {
            this.transformTimerId = null;
            p.starTimer = CONFIG.PHYSICS.STAR_INVINCIBLE_TIME;
            p.isTransformed = true;
            this.setMode('playing');
          }, 800);
          return;
        } else if (it.kind === 'heal') {
          if (p.hp < p.maxHp) { p.hp += 1; this.spawnPopup(it.x, it.y - 8, 'HP+1', '#ff80ab'); }
          else { this.score += 300; this.spawnPopup(it.x, it.y - 8, '+300', '#ff80ab'); }
          AudioFX.play('heal');
          this.spawnParticles(it.x, it.y, '#ff80ab', 10, 75);
        } else if (it.kind === 'oneup') {
          this.lives += 1;
          AudioFX.play('oneup');
          this.spawnPopup(it.x, it.y - 10, '1UP!', '#8dff9a');
          this.spawnParticles(it.x, it.y, '#8dff9a', 14, 95);
        }
      }
    },

    updateProjectiles(dt) {
      const p = this.player;
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.age += dt;
        pr.life -= dt;
        if (pr.kind === 'boomerang') {
          if (!pr.returning) {
            pr.vx -= pr.dir * 380 * dt;
            if (pr.vx * pr.dir <= 0 || pr.age > 0.58) pr.returning = true;
            pr.x += pr.vx * dt;
          } else {
            const dx = p.x + p.w / 2 - pr.x;
            const dy = p.y + p.h / 2 - pr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 14) { this.projectiles.splice(i, 1); continue; }
            pr.x += (dx / dist) * 250 * dt;
            pr.y += (dy / dist) * 250 * dt;
          }
        } else if (pr.kind === 'bubble') {
          pr.x += pr.vx * dt;
          pr.y = pr.baseY + Math.sin(pr.age * 7) * 9 - pr.age * 16;
        } else {
          pr.x += pr.vx * dt;
          pr.y += pr.vy * dt;
        }

        let dead = pr.life <= 0 || pr.x < this.camera.x - 40 || pr.x > this.camera.x + CONFIG.VIRTUAL_WIDTH + 60;
        if (!dead && (pr.kind === 'slingshot' || pr.kind === 'marble')) {
          for (const s of this.stage.solids) {
            if (s.kind === 'platform') continue;
            if (this.aabb(pr.x - pr.w / 2, pr.y - pr.h / 2, pr.w, pr.h, s.x, s.y, s.w, s.h)) {
              this.spawnParticles(pr.x, pr.y, '#e2e8f0', 4, 45);
              dead = true;
              break;
            }
          }
        }
        if (!dead) {
          for (const bw of this.stage.breakables) {
            if (bw.broken) continue;
            if (this.aabb(pr.x - pr.w / 2, pr.y - pr.h / 2, pr.w, pr.h, bw.x, bw.y, bw.w, bw.h)) {
              this.damageBreakable(bw, pr.damage, this.player.isTransformed);
              if (pr.kind !== 'boomerang') { dead = true; break; }
            }
          }
        }
        if (!dead) {
          for (const sw of this.stage.switches) {
            if (sw.pressed) continue;
            if (this.aabb(pr.x - pr.w / 2, pr.y - pr.h / 2, pr.w, pr.h, sw.x, sw.y, sw.w, sw.h)) {
              sw.pressed = true;
              AudioFX.play('switch');
              this.spawnParticles(sw.x + sw.w / 2, sw.y, sw.color, 12, 85);
              for (const sh of this.stage.shutters) {
                if (sh.linkId === sw.id) sh.open = true;
              }
            }
          }
        }
        if (!dead) {
          for (const e of this.stage.enemies) {
            if (!e.alive) continue;
            if (!this.aabb(pr.x - pr.w / 2, pr.y - pr.h / 2, pr.w, pr.h, e.x, e.y, e.w, e.h)) continue;
            const lastHit = pr.hitMap.get(e) ?? -99;
            if (pr.age - lastHit < 0.25) continue;
            pr.hitMap.set(e, pr.age);
            this.hitEnemy(e, pr.damage, 'weapon');
            if (pr.kind !== 'boomerang') { dead = true; break; }
          }
        }
        if (dead) this.projectiles.splice(i, 1);
      }
    },

    updateEnemies(dt, prevBottom, meleeBox) {
      const p = this.player;
      const pcx = p.x + p.w / 2;
      const pcy = p.y + p.h / 2;

      for (const e of this.stage.enemies) {
        if (!e.alive) {
          if (e.deadTimer > 0) e.deadTimer -= dt;
          continue;
        }
        if (e.hitFlash > 0) e.hitFlash -= dt;

        e.phase += dt * 6;
        const ecx = e.x + e.w / 2;
        const ecy = e.y + e.h / 2;
        const distX = pcx - ecx;
        const absDist = Math.abs(distX);

        if (e.kind === 'mouse') {
          e.x += e.vx * dt;
          if (e.x <= e.minX && e.vx < 0 && e.x >= e.minX - 12) { e.x = e.minX; e.vx = 72; }
          if (e.x + e.w >= e.maxX && e.vx > 0 && e.x + e.w <= e.maxX + 12) { e.x = e.maxX - e.w; e.vx = -72; }
          e.facing = e.vx >= 0 ? 1 : -1;
        } else if (e.kind === 'dog') {
          if (absDist < 120 && Math.abs(pcy - ecy) < 60) {
            e.aiState = 'dash';
            e.vx = (distX >= 0 ? 1 : -1) * 108;
          } else {
            e.aiState = 'patrol';
            e.vx = (e.vx >= 0 ? 1 : -1) * 38;
          }
          e.x += e.vx * dt;
          if (e.x <= e.minX && e.vx < 0 && e.x >= e.minX - 12) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x + e.w >= e.maxX && e.vx > 0 && e.x + e.w <= e.maxX + 12) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
          e.facing = e.vx >= 0 ? 1 : -1;
        } else if (e.kind === 'tanuki') {
          e.aiTimer -= dt;
          if (e.aiState === 'patrol') {
            e.x += e.vx * dt;
            if (e.x <= e.minX && e.vx < 0 && e.x >= e.minX - 12) { e.x = e.minX; e.vx = 34; }
            if (e.x + e.w >= e.maxX && e.vx > 0 && e.x + e.w <= e.maxX + 12) { e.x = e.maxX - e.w; e.vx = -34; }
            e.facing = e.vx >= 0 ? 1 : -1;
            if (e.aiTimer <= 0) { e.aiState = 'curl'; e.aiTimer = 1.9; }
          } else if (e.aiTimer <= 0) {
            e.aiState = 'patrol'; e.aiTimer = 2.6;
          }
        } else if (e.kind === 'wolf') {
          const dir = absDist < 170 ? (distX >= 0 ? 1 : -1) : (e.vx >= 0 ? 1 : -1);
          e.vx = dir * (absDist < 170 ? 64 : 40);
          e.facing = dir;
          e.aiTimer -= dt;
          if (e.grounded && e.aiTimer <= 0) { e.vy = -175; e.grounded = false; e.aiTimer = 1.05; }
          e.vy += 650 * dt;
          e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x + e.vx * dt));
          e.y += e.vy * dt;
          if (e.y >= e.homeY - e.h) { e.y = e.homeY - e.h; e.vy = 0; e.grounded = true; }
        } else if (e.kind === 'boar') {
          e.aiTimer -= dt;
          if (e.aiState === 'patrol') {
            e.x += e.vx * dt;
            if (e.x <= e.minX) { e.x = e.minX; e.vx = 30; }
            if (e.x + e.w >= e.maxX) { e.x = e.maxX - e.w; e.vx = -30; }
            e.facing = e.vx >= 0 ? 1 : -1;
            if (absDist < 140 && Math.abs(pcy - ecy) < 60 && e.aiTimer <= 0) {
              e.aiState = 'windup'; e.facing = distX >= 0 ? 1 : -1; e.aiTimer = 0.6;
            }
          } else if (e.aiState === 'windup') {
            if (Math.random() < 0.35) this.spawnParticles(e.x + (e.facing === 1 ? 0 : e.w), e.y + e.h - 2, '#d8c3a5', 1, 28);
            if (e.aiTimer <= 0) { e.aiState = 'charge'; e.vx = e.facing * 155; e.aiTimer = 0.9; }
          } else {
            e.x += e.vx * dt;
            if (e.x <= e.minX || e.x + e.w >= e.maxX || e.aiTimer <= 0) {
              e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x));
              e.aiState = 'patrol'; e.vx = -e.facing * 30; e.aiTimer = 1.6;
            }
          }
        } else if (e.kind === 'bear' || e.kind === 'bossBear') {
          e.aiTimer -= dt;
          const speed = e.boss ? 42 : 24;
          if (e.aiState === 'patrol') {
            const dir = e.boss && absDist < 260 ? (distX >= 0 ? 1 : -1) : (e.vx >= 0 ? 1 : -1);
            e.vx = dir * speed;
            e.x += e.vx * dt;
            if (e.x <= e.minX) { e.x = e.minX; e.vx = speed; }
            if (e.x + e.w >= e.maxX) { e.x = e.maxX - e.w; e.vx = -speed; }
            e.facing = e.vx >= 0 ? 1 : -1;
            if (e.aiTimer <= 0 && absDist < (e.boss ? 260 : 190)) {
              e.aiState = 'stomp';
              e.vy = e.boss ? -230 : -190;
              e.grounded = false;
              e.aiTimer = e.boss ? 1.8 : 2.6;
            }
          } else {
            e.vy += 680 * dt;
            if (e.boss) e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x + e.facing * 56 * dt));
            e.y += e.vy * dt;
            if (e.y >= e.homeY - e.h) {
              e.y = e.homeY - e.h; e.vy = 0; e.grounded = true; e.aiState = 'patrol';
              AudioFX.play('bearStomp');
              this.triggerShake(e.boss ? 0.24 : 0.16, e.boss ? 4.2 : 3.0);
              this.spawnParticles(e.x + e.w / 2, e.y + e.h, e.boss ? '#ffe082' : '#d6c1a3', e.boss ? 12 : 8, 80);
            }
          }
        } else if (e.kind === 'pigeon') {
          e.x += e.vx * dt;
          if (e.x < e.minX && e.vx < 0 && e.x >= e.minX - 60) {
            e.x = e.minX; e.vx = 52;
          } else if (e.x + e.w > e.maxX && e.vx > 0 && e.x <= e.maxX + 60) {
            e.x = e.maxX - e.w; e.vx = -52;
          }
          e.y = e.homeY + Math.sin(e.phase * 1.1) * 6;
          e.facing = e.vx >= 0 ? 1 : -1;
          // プレイヤーが真下にいるとフンを落として攻撃！
          e.dropCd = Math.max(0, (e.dropCd || 0) - dt);
          if (e.dropCd <= 0 && absDist < 36 && pcy > ecy + 24) {
            e.dropCd = 2.2;
            this.enemyProjectiles.push({
              x: ecx, y: e.y + e.h, vx: 0, vy: 40, gravity: 320, r: 3, life: 2.0, color: '#f8fafc', kind: 'poop',
            });
          }
        } else if (e.kind === 'crow') {
          e.dropCd = Math.max(0, (e.dropCd || 0) - dt);
          if (e.aiState === 'patrol') {
            e.x += e.vx * dt;
            if (e.x < e.minX && e.vx < 0 && e.x >= e.minX - 60) {
              e.x = e.minX; e.vx = 40;
            } else if (e.x + e.w > e.maxX && e.vx > 0 && e.x <= e.maxX + 60) {
              e.x = e.maxX - e.w; e.vx = -40;
            }
            e.y = e.homeY + Math.sin(e.phase * 0.9) * 5;
            e.facing = e.vx >= 0 ? 1 : -1;
            e.aiTimer -= dt;
            // 真下にいるときはフン/羽弾を落とす！
            if (e.dropCd <= 0 && absDist < 42 && pcy > ecy + 24) {
              e.dropCd = 2.0;
              this.enemyProjectiles.push({
                x: ecx, y: e.y + e.h, vx: (distX >= 0 ? 1 : -1) * 18, vy: 55, gravity: 340, r: 3, life: 2.0, color: '#e2e8f0', kind: 'poop',
              });
            }
            if (absDist < 120 && e.aiTimer <= 0 && pcy > ecy + 20) {
              e.aiState = 'dive';
              const dx = pcx - ecx;
              const dy = pcy - ecy;
              const len = Math.max(1, Math.hypot(dx, dy));
              e.vx = (dx / len) * 145;
              e.vy = (dy / len) * 145;
              e.facing = e.vx >= 0 ? 1 : -1;
            }
          } else if (e.aiState === 'dive') {
            e.x += e.vx * dt;
            e.y += e.vy * dt;
            if (e.y > 205 || e.x < e.minX - 40 || e.x > e.maxX + 40) e.aiState = 'return';
          } else {
            e.y -= 78 * dt;
            if (e.y <= e.homeY) { e.y = e.homeY; e.aiState = 'patrol'; e.vx = e.facing * 40; e.vy = 0; e.aiTimer = 2.0; }
          }
        }

        if (meleeBox && !p.meleeHitSet.has(e) && this.aabb(meleeBox.x, meleeBox.y, meleeBox.w, meleeBox.h, e.x, e.y, e.w, e.h)) {
          p.meleeHitSet.add(e);
          const dmg = p.isTransformed ? 5 : this.getCurrentWeapon().damage;
          this.hitEnemy(e, dmg, p.isTransformed ? 'star' : 'weapon');
          if (!e.alive) continue;
        }

        if (this.aabb(p.x, p.y, p.w, p.h, e.x, e.y, e.w, e.h)) {
          if (p.starTimer > 0) {
            this.hitEnemy(e, e.boss ? 5 : 99, 'star');
          } else if (p.vy > 0 && prevBottom <= e.y + 12) {
            p.vy = CONFIG.PHYSICS.STOMP_BOUNCE_VELOCITY;
            p.grounded = false;
            p.coyoteTimer = 0;
            this.hitEnemy(e, 2, 'stomp');
          } else {
            this.damagePlayer();
          }
        }
      }
    },

    hitEnemy(enemy, damage, method) {
      if (!enemy.alive) return;
      if (enemy.kind === 'tanuki' && enemy.aiState === 'curl' && method !== 'star') {
        AudioFX.play('guard');
        this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#d8e4ff', 4, 55);
        this.spawnPopup(enemy.x + enemy.w / 2, enemy.y - 4, 'GUARD', '#b8d4ff');
        return;
      }
      enemy.hp -= damage;
      enemy.hitFlash = 0.14;
      // 武器・変身ヒット時の軽いノックバック
      if (!enemy.boss && (method === 'weapon' || method === 'star')) {
        const pushDir = this.player.x < enemy.x ? 1 : -1;
        enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX - enemy.w, enemy.x + pushDir * (method === 'star' ? 14 : 6)));
      }
      const style = method === 'star' ? 'super' : (damage >= 2 && method === 'weapon' ? 'weapon' : 'normal');
      this.spawnDamagePopup(enemy.x + enemy.w / 2, enemy.y + 4, damage, style);

      if (enemy.hp <= 0) this.defeatEnemy(enemy, method);
      else {
        AudioFX.play(method === 'stomp' ? 'stomp' : 'enemyHit');
        this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#ffd1dc', 5, 65);
      }
    },

    defeatEnemy(enemy, method) {
      enemy.alive = false;
      enemy.deadTimer = 0.35;
      this.score += enemy.scoreValue;
      this.hitstopTimer = enemy.boss ? 0.08 : (method === 'star' ? 0.025 : 0.045);
      this.triggerShake(enemy.boss ? 0.28 : 0.10, enemy.boss ? 4.8 : 2.0);
      AudioFX.play(enemy.boss ? 'clear' : (method === 'stomp' ? 'stomp' : 'enemyDefeat'));
      this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, enemy.boss ? '#ffe082' : '#ff9aa2', enemy.boss ? 24 : 10, enemy.boss ? 130 : 95);
      if (enemy.boss) {
        this.goArrowTimer = 5.0;
        this.spawnPopup(enemy.x + enemy.w / 2, enemy.y - 10, '中ボス撃破! ゴールへ GO >>', '#ffe066');
      }
    },

    loseLifeOrGameOver() {
      if (this.mode === 'dying') return;
      AudioFX.play('hurt');
      AudioFX.updateInvincibleBGM(0, false);
      this.triggerShake(0.22, 3.8);
      this.player.hp = 0;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.isTransformed = false;
      this.player.starTimer = 0;
      this.dyingTimer = 0;
      this.dyingHopped = false;
      this.setMode('dying');
    },

    finishDeathSequence() {
      this.lives -= 1;
      if (this.lives <= 0) {
        this.setMode('gameover');
        return;
      }
      const cp = this.stage.checkpoint;
      if (cp && cp.reached) {
        // 中間地点通過済み → 中間地点から全快＋3カウントダウンで復活
        this.respawnAtCheckpointOrStart();
        this.startStageCountdown();
      } else {
        // 中間地点未通過 → ステージ最初から即リスタート（カウントダウンなし）
        this.loadStage(this.currentStageIndex, false);
        this.setMode('playing');
      }
    },

    damagePlayer() {
      const p = this.player;
      if (p.invincibleTimer > 0 || p.starTimer > 0) return;

      p.hp -= 1;
      AudioFX.play('hurt');
      this.triggerShake(0.18, 3.2);
      this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ff6b6b', 10, 90);

      if (p.hp <= 0) {
        this.loseLifeOrGameOver();
        return;
      }
      p.vy = -190;
      p.vx = -p.facing * 120;
      p.invincibleTimer = CONFIG.PHYSICS.HURT_INVINCIBLE_TIME;
    },

    aabb(ax, ay, aw, ah, bx, by, bw, bh) {
      return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    },

    /* =================================================================
       テーマ別背景・足場・小道具・敵・HUD描画
       ================================================================= */
    render() {
      const W = CONFIG.VIRTUAL_WIDTH;
      const H = CONFIG.VIRTUAL_HEIGHT;
      const camX = Math.round(this.camera.x + (this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeStrength * 2 : 0));
      const camY = Math.round(this.camera.y + (this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeStrength * 2 : 0));

      this.renderBackground(W, H, camX);

      ctx.save();
      ctx.translate(-camX, -camY);

      this.renderMotes(camX, W);
      this.renderSolids(camX, W);
      this.renderProps(camX, W);
      this.renderSprings();
      this.renderSwitchesAndShutters();
      this.renderBreakables();
      this.renderOverheadBlocks();
      this.renderCheckpoint();
      this.renderGoal();
      this.renderMiniBoss();
      this.renderCoins();
      this.renderItems();
      this.renderEnemies();
      this.renderProjectiles();
      this.renderEnemyProjectiles();
      if (this.mode !== 'title' && this.mode !== 'charSelect' && this.mode !== 'stageSelect') {
        this.renderPlayer();
      }
      this.renderArenaWalls();
      this.renderParticles();
      this.renderPopups();

      ctx.restore();

      this.renderAtmosphereVignette(W, H);

      if (this.mode !== 'title' && this.mode !== 'charSelect' && this.mode !== 'stageSelect') {
        this.renderCanvasHUD();
      }
    },

    renderBackground(W, H, camX) {
      // 全10ステージ共通 多重スクロール（パララックス）背景
      const farKey = `stage${this.stage.id}Far`;
      const midKey = `stage${this.stage.id}Mid`;
      if (Assets.has(farKey)) {
        ctx.imageSmoothingEnabled = false;
        const farImg = Assets.images[farKey];
        const farW = W;
        const farShift = -((Math.round(camX * 0.18) % farW) + farW) % farW;
        for (let x = farShift; x < W; x += farW) {
          ctx.drawImage(farImg, x, 0, farW, H);
        }

        if (Assets.has(midKey)) {
          const midImg = Assets.images[midKey];
          const midW = W;
          const midShift = -((Math.round(camX * 0.50) % midW) + midW) % midW;
          for (let x = midShift; x < W; x += midW) {
            ctx.drawImage(midImg, x, -20, midW, H);
          }
        }
        return;
      }

      if (Assets.has('bg')) {
        const bgImg = Assets.images.bg;
        const offset = -((camX * 0.2) % bgImg.width);
        for (let x = offset; x < W; x += bgImg.width) ctx.drawImage(bgImg, Math.round(x), 0);
        return;
      }

      const t = this.stage.theme;
      const sky = ctx.createLinearGradient(0, 0, 0, H);

      if (t === 'town' || t === 'countryside') {
        sky.addColorStop(0, '#1e2752'); sky.addColorStop(0.5, '#59487a'); sky.addColorStop(0.82, '#cf8870'); sky.addColorStop(1, '#f4c890');
      } else if (t === 'bus_station' || t === 'train') {
        sky.addColorStop(0, '#2a3345'); sky.addColorStop(1, '#4a5568');
      } else if (t === 'meadow') {
        sky.addColorStop(0, '#3a8ee6'); sky.addColorStop(0.6, '#7ec8f7'); sky.addColorStop(1, '#d8f3ff');
      } else if (t === 'forest') {
        sky.addColorStop(0, '#0f2922'); sky.addColorStop(0.55, '#1f4d3b'); sky.addColorStop(1, '#4a7a52');
      } else if (t === 'river') {
        sky.addColorStop(0, '#2b95d6'); sky.addColorStop(0.65, '#82d8f0'); sky.addColorStop(1, '#d9f7ff');
      } else if (t === 'mountain') {
        sky.addColorStop(0, '#15152b'); sky.addColorStop(0.55, '#3b2d54'); sky.addColorStop(1, '#7a4b5c');
      } else { // summit
        sky.addColorStop(0, '#090b1a'); sky.addColorStop(0.55, '#182042'); sky.addColorStop(1, '#313d6e');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 電車・バス車内テーマ（窓の外が流れる）
      if (t === 'bus_station' || t === 'train') {
        const sway = t === 'train' ? Math.sin(this.time * 9) * 1.5 : 0;
        ctx.save();
        ctx.translate(0, sway);
        const scroll = Math.round((this.time * (t === 'train' ? 140 : 65)) + camX * 0.4);
        for (let wx = -((camX * 0.5) % 96) - 96; wx < W + 96; wx += 96) {
          // 窓枠
          ctx.fillStyle = '#242b38';
          ctx.fillRect(wx + 8, 48, 80, 96);
          // 外の景色
          ctx.fillStyle = t === 'train' ? '#6b85b5' : '#e09b78';
          ctx.fillRect(wx + 12, 52, 72, 88);
          ctx.fillStyle = '#2e3b4e';
          for (let i = 0; i < 3; i++) {
            const bx = ((wx + 12 + i * 32 - scroll % 96) % 72 + 72) % 72 + wx + 12;
            ctx.fillRect(bx, 108, 12, 32);
          }
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          ctx.fillRect(wx + 18, 56, 8, 72);
        }
        // つり革
        ctx.fillStyle = '#a0aec0';
        ctx.fillRect(0, 26, W, 3);
        for (let tx = -((camX * 0.8) % 64); tx < W; tx += 64) {
          ctx.fillRect(tx + 30, 29, 2, 16);
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 2;
          ctx.strokeRect(tx + 27, 45, 8, 10);
        }
        ctx.restore();
        return;
      }

      // 星（夜・夕方・山奥・山頂）
      if (t === 'town' || t === 'countryside' || t === 'mountain' || t === 'summit') {
        ctx.fillStyle = t === 'summit' ? 'rgba(255,252,230,0.9)' : 'rgba(255,248,224,0.68)';
        const starCount = t === 'summit' ? 52 : 28;
        for (let i = 0; i < starCount; i++) {
          const sx = ((i * 53 - Math.round(camX * 0.04)) % W + W) % W;
          const sy = 8 + ((i * 29) % (t === 'summit' ? 120 : 84));
          const blink = Math.sin(this.time * 2 + i) > 0.35 ? 2 : 1;
          ctx.fillRect(sx, sy, blink, blink);
        }
      }

      // 太陽 or 大きな月（最終ステージ）
      if (t === 'summit') {
        const mx = 340 - Math.round(camX * 0.02);
        const my = 76;
        const glow = ctx.createRadialGradient(mx, my, 20, mx, my, 92);
        glow.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
        glow.addColorStop(0.45, 'rgba(255, 232, 150, 0.32)');
        glow.addColorStop(1, 'rgba(255, 232, 150, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(mx - 92, my - 92, 184, 184);
        ctx.fillStyle = '#fff8d1';
        ctx.beginPath();
        ctx.arc(mx, my, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ebe1b2';
        ctx.beginPath(); ctx.arc(mx - 12, my - 8, 8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(mx + 14, my + 10, 6, 0, Math.PI * 2); ctx.fill();
      } else {
        const sunX = 368 - Math.round(camX * 0.05);
        const sunY = t === 'meadow' || t === 'river' ? 58 : 132;
        const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 68);
        halo.addColorStop(0, 'rgba(255, 248, 205, 0.95)');
        halo.addColorStop(0.4, 'rgba(255, 220, 148, 0.35)');
        halo.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(sunX - 68, sunY - 68, 136, 136);
        ctx.fillStyle = '#fff7d4';
        ctx.beginPath();
        ctx.arc(sunX, sunY, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // 遠景の山/ビル
      ctx.fillStyle = t === 'meadow' ? '#4f9e5d'
        : t === 'river' ? '#4d9bb5'
        : t === 'forest' ? '#16382b'
        : t === 'summit' ? '#1e2747'
        : '#2d3154';
      const farShift = Math.round(camX * 0.14);
      for (let x = -(farShift % 160) - 160; x < W + 160; x += 160) {
        ctx.beginPath();
        ctx.moveTo(x, 224);
        ctx.lineTo(x + 58, 118);
        ctx.lineTo(x + 114, 166);
        ctx.lineTo(x + 148, 134);
        ctx.lineTo(x + 160, 224);
        ctx.closePath();
        ctx.fill();
      }

      // 森林テーマの木漏れ日
      if (t === 'forest') {
        ctx.fillStyle = 'rgba(255, 248, 180, 0.08)';
        for (let i = 0; i < 4; i++) {
          const rx = ((i * 150 - Math.round(camX * 0.25)) % (W + 140) + (W + 140)) % (W + 140) - 60;
          ctx.beginPath();
          ctx.moveTo(rx, 0); ctx.lineTo(rx + 36, 0); ctx.lineTo(rx - 28, H); ctx.lineTo(rx - 64, H);
          ctx.closePath();
          ctx.fill();
        }
      }

      // 川辺の水面
      if (t === 'river') {
        ctx.fillStyle = 'rgba(40, 148, 214, 0.72)';
        ctx.fillRect(0, 228, W, H - 228);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        for (let wx = -((Math.round(this.time * 28 + camX)) % 40); wx < W; wx += 40) {
          ctx.fillRect(wx, 234 + (wx % 3) * 4, 18, 2);
        }
      }

      // 雲
      ctx.fillStyle = t === 'meadow' || t === 'river' ? 'rgba(255,255,255,0.62)' : 'rgba(255,228,196,0.28)';
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 120 - Math.round(camX * 0.08 + this.time * 6)) % (W + 140) + (W + 140)) % (W + 140) - 70;
        const cy = 38 + (i % 3) * 26;
        ctx.fillRect(cx, cy, 46, 8);
        ctx.fillRect(cx + 8, cy - 6, 26, 6);
      }

      // 中景シルエット
      ctx.fillStyle = t === 'meadow' ? '#2e7d43'
        : t === 'forest' ? '#0d261c'
        : t === 'river' ? '#2c728a'
        : t === 'summit' ? '#12172e'
        : '#1e2740';
      const midShift = Math.round(camX * 0.32);
      for (let x = -(midShift % 48) - 48; x < W + 48; x += 48) {
        const h = 38 + ((Math.abs(x + midShift) * 7) % 24);
        ctx.fillRect(x, 224 - h, 26, h);
        ctx.fillRect(x + 6, 224 - h - 10, 14, 10);
      }
    },

    renderMotes(camX, W) {
      for (const m of this.stage.motes) {
        const mx = (m.x + this.time * m.speedX) % this.stage.width;
        if (mx < camX - 8 || mx > camX + W + 8) continue;
        const my = m.y + Math.sin(this.time * 1.4 + m.phase) * 8;
        const alpha = 0.32 + Math.sin(this.time * 2.5 + m.phase) * 0.22;
        ctx.fillStyle = `rgba(255, 240, 180, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(mx), Math.round(my), m.size, m.size);
      }
    },

    renderSolids(camX, W) {
      const T = CONFIG.TILE_SIZE;
      const t = this.stage.theme;
      const hasTileImg = Assets.has('tiles');

      // テーマ別配色
      const palettes = {
        town:        { top: '#5a6270', hi: '#8d96a6', body: '#363b45', sub: '#262a33', plat: '#8f623d' },
        bus_station: { top: '#808b99', hi: '#cbd5e0', body: '#4a5568', sub: '#2d3748', plat: '#c9a64b' },
        train:       { top: '#94a3b8', hi: '#e2e8f0', body: '#475569', sub: '#334155', plat: '#3b82c4' },
        meadow:      { top: '#3f9c4e', hi: '#78e06c', body: '#61412d', sub: '#472d1e', plat: '#c4864b' },
        countryside: { top: '#4b8f4e', hi: '#82d46e', body: '#5c4030', sub: '#402c20', plat: '#b87f47' },
        forest:      { top: '#2d6e3f', hi: '#5ec26e', body: '#422c20', sub: '#2e1d14', plat: '#7a5233' },
        river:       { top: '#3c9c5c', hi: '#7de08b', body: '#595c66', sub: '#3c3f4a', plat: '#b8824f' },
        mountain:    { top: '#4c465c', hi: '#7d7591', body: '#332e40', sub: '#211d29', plat: '#8c694a' },
        summit:      { top: '#586280', hi: '#9aa8cc', body: '#2b3042', sub: '#1a1e2b', plat: '#7c8aa6' },
      };
      const pal = palettes[t] || palettes.meadow;

      for (const s of this.stage.solids) {
        if (s.x + s.w < camX - 16 || s.x > camX + W + 16) continue;
        if (hasTileImg) {
          const img = Assets.images.tiles;
          const tw = CONFIG.ASSETS.tiles.tileWidth;
          const th = CONFIG.ASSETS.tiles.tileHeight;
          const cols = Math.ceil(s.w / T);
          const rows = Math.ceil(s.h / T);
          for (let r = 0; r < rows; r++) {
            const dh = Math.min(T, s.h - r * T);
            for (let c = 0; c < cols; c++) {
              const dw = Math.min(T, s.w - c * T);
              const key = s.kind === 'platform' ? 'platform' : s.kind === 'brick' ? 'brick' : (r === 0 ? 'groundTop' : 'groundBody');
              const [tc, tr] = CONFIG.ASSETS.tiles.map[key];
              ctx.drawImage(img, tc * tw, tr * th, tw, th, s.x + c * T, s.y + r * T, dw, dh);
            }
          }
          continue;
        }

        if (s.kind === 'ground') {
          const gKey = `stage${this.stage.id}Ground`;
          if (Assets.has(gKey)) {
            // ステージ地面タイル（スクロール倍率1.0、上端を当たり判定の床に合わせる）
            ctx.imageSmoothingEnabled = false;
            const gImg = Assets.images[gKey];
            const tileW = 336;
            const drawH = Math.max(s.h + 6, Math.round(gImg.height * (tileW / gImg.width)));
            ctx.save();
            ctx.beginPath();
            ctx.rect(s.x, s.y - 6, s.w, s.h + 6);
            ctx.clip();
            const startTileX = Math.floor(s.x / tileW) * tileW;
            for (let tx = startTileX; tx < s.x + s.w; tx += tileW) {
              ctx.drawImage(gImg, tx, s.y - 4, tileW, drawH);
            }
            ctx.restore();
            continue;
          }
          ctx.fillStyle = pal.body;
          ctx.fillRect(s.x, s.y, s.w, s.h);
          ctx.fillStyle = pal.sub;
          for (let ty = s.y + 8; ty < s.y + s.h; ty += 10) {
            for (let tx = s.x + ((ty / 10) % 2 ? 4 : 0); tx < s.x + s.w - 4; tx += 14) {
              ctx.fillRect(tx, ty, 8, 5);
            }
          }
          ctx.fillStyle = pal.top;
          ctx.fillRect(s.x, s.y, s.w, 6);
          ctx.fillStyle = pal.hi;
          ctx.fillRect(s.x, s.y, s.w, 2);
        } else if (s.kind === 'brick') {
          ctx.fillStyle = '#5c556e';
          ctx.fillRect(s.x, s.y, s.w, s.h);
          ctx.fillStyle = '#3c364a';
          for (let ty = s.y; ty < s.y + s.h; ty += 12) {
            ctx.fillRect(s.x, ty + 11, s.w, 1);
            const off = ((ty - s.y) / 12) % 2 === 0 ? 0 : 8;
            for (let tx = s.x + off; tx < s.x + s.w; tx += 16) ctx.fillRect(tx, ty, 1, 12);
          }
          ctx.fillStyle = '#9b93b3';
          ctx.fillRect(s.x, s.y, s.w, 2);
        } else {
          ctx.fillStyle = '#3d281a';
          ctx.fillRect(s.x, s.y, s.w, s.h);
          ctx.fillStyle = pal.plat;
          ctx.fillRect(s.x, s.y, s.w, s.h - 2);
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(s.x, s.y, s.w, 2);
        }
      }
    },

    renderProps(camX, W) {
      for (const pr of this.stage.props) {
        if (pr.x < camX - 64 || pr.x > camX + W + 64) continue;
        if (pr.kind === 'busstop') {
          ctx.fillStyle = '#cbd5e0';
          ctx.fillRect(pr.x, pr.y - 44, 3, 44);
          ctx.fillStyle = '#2b6cb0';
          ctx.beginPath(); ctx.arc(pr.x + 1, pr.y - 46, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.fillRect(pr.x - 4, pr.y - 48, 10, 4);
        } else if (pr.kind === 'streetlight') {
          ctx.fillStyle = '#2d3748';
          ctx.fillRect(pr.x, pr.y - 52, 3, 52);
          ctx.fillRect(pr.x, pr.y - 52, 12, 3);
          ctx.fillStyle = 'rgba(255, 240, 170, 0.35)';
          ctx.beginPath(); ctx.arc(pr.x + 10, pr.y - 46, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff6c2';
          ctx.fillRect(pr.x + 8, pr.y - 49, 5, 4);
        } else if (pr.kind === 'stationsign') {
          ctx.fillStyle = '#4a5568';
          ctx.fillRect(pr.x - 16, pr.y - 38, 3, 38);
          ctx.fillRect(pr.x + 13, pr.y - 38, 3, 38);
          ctx.fillStyle = '#edf2f7';
          ctx.fillRect(pr.x - 20, pr.y - 48, 40, 14);
          ctx.fillStyle = '#38a169';
          ctx.fillRect(pr.x - 20, pr.y - 38, 40, 4);
        } else if (pr.kind === 'house') {
          ctx.fillStyle = '#e8dcc4';
          ctx.fillRect(pr.x - 24, pr.y - 34, 48, 34);
          ctx.fillStyle = '#7c3f32';
          ctx.beginPath(); ctx.moveTo(pr.x - 30, pr.y - 34); ctx.lineTo(pr.x, pr.y - 54); ctx.lineTo(pr.x + 30, pr.y - 34); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#f6d58e';
          ctx.fillRect(pr.x - 12, pr.y - 24, 10, 10);
          ctx.fillStyle = '#6b4226';
          ctx.fillRect(pr.x + 6, pr.y - 18, 10, 18);
        } else if (pr.kind === 'pole') {
          ctx.fillStyle = '#4b433c';
          ctx.fillRect(pr.x, pr.y - 68, 4, 68);
          ctx.fillRect(pr.x - 10, pr.y - 62, 24, 3);
        } else if (pr.kind === 'seat') {
          ctx.fillStyle = '#2c5282';
          ctx.fillRect(pr.x, pr.y - 14, 72, 14);
          ctx.fillStyle = '#4299e1';
          ctx.fillRect(pr.x + 2, pr.y - 12, 68, 6);
        }
      }
    },

    /* =================================================================
       新ギミック描画関数群（後からPNG画像へ差し替えやすいよう分離）
       ================================================================= */
    renderSprings() {
      for (const sp of this.stage.springs) {
        const compress = sp.anim > 0 ? Math.sin((sp.anim / 0.28) * Math.PI) * 5 : 0;
        const topY = sp.y - compress;
        // バネのコイル
        ctx.strokeStyle = '#cbd5e0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sp.x + 6, sp.y + sp.h);
        ctx.lineTo(sp.x + 22, sp.y + sp.h - 4);
        ctx.lineTo(sp.x + 6, topY + 4);
        ctx.lineTo(sp.x + 22, topY + 2);
        ctx.stroke();
        // 台座
        ctx.fillStyle = '#2d3748';
        ctx.fillRect(sp.x + 2, sp.y + sp.h - 3, sp.w - 4, 3);
        // 上のジャンプ板（黄色＆赤ストライプで視認性高く）
        ctx.fillStyle = '#ff4d6d';
        ctx.fillRect(sp.x, topY, sp.w, 5);
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(sp.x + 3, topY, sp.w - 6, 3);
        ctx.fillStyle = '#fff9d6';
        ctx.fillRect(sp.x + 6, topY, sp.w - 12, 1);
      }
    },

    renderSwitchesAndShutters() {
      // スイッチとシャッターを同じ色の点線ラインで紐付け表示
      for (const sw of this.stage.switches) {
        for (const sh of this.stage.shutters) {
          if (sh.linkId !== sw.id) continue;
          ctx.save();
          ctx.strokeStyle = sw.pressed ? '#5ee678' : sw.color;
          ctx.globalAlpha = sw.pressed ? 0.5 : 0.72;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(sw.x + sw.w / 2, sw.y + sw.h / 2);
          ctx.lineTo(sh.x + sh.w / 2, sh.y + sh.h / 2);
          ctx.stroke();
          ctx.restore();
        }

        const pressOffset = sw.pressed ? 6 : 0;
        ctx.fillStyle = '#2d3748';
        ctx.fillRect(sw.x - 2, sw.y + sw.h - 3, sw.w + 4, 4);
        ctx.fillStyle = sw.pressed ? '#5ee678' : sw.color;
        ctx.fillRect(sw.x, sw.y + pressOffset, sw.w, sw.h - pressOffset);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sw.pressed ? 'ON' : (sw.label || 'SW'), sw.x + sw.w / 2, sw.y + pressOffset - 2);
        ctx.textAlign = 'left';
      }

      // シャッター扉
      for (const sh of this.stage.shutters) {
        const currH = Math.round(sh.h * (1 - sh.openProgress));
        if (currH <= 2) continue;
        // 外枠レール
        ctx.fillStyle = '#1f2433';
        ctx.fillRect(sh.x - 2, sh.y - 2, sh.w + 4, sh.h + 2);
        // シャッター本体
        ctx.fillStyle = '#58627a';
        ctx.fillRect(sh.x, sh.y, sh.w, currH);
        ctx.fillStyle = '#3c4457';
        for (let y = sh.y + 8; y < sh.y + currH; y += 10) {
          ctx.fillRect(sh.x, y, sh.w, 2);
        }
        // スイッチと同色のマーク帯
        ctx.fillStyle = sh.color;
        ctx.fillRect(sh.x, sh.y + Math.max(0, currH - 14), sh.w, 10);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LOCK', sh.x + sh.w / 2, sh.y + Math.max(8, currH - 6));
        ctx.textAlign = 'left';
      }
    },

    renderBreakables() {
      for (const bw of this.stage.breakables) {
        if (bw.broken) continue;
        const flash = bw.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0;
        ctx.fillStyle = flash ? '#fff' : '#8c5a32';
        ctx.fillRect(bw.x, bw.y, bw.w, bw.h);
        // 木箱/バリケードのクロス枠
        ctx.strokeStyle = flash ? '#ffe28a' : '#4a2c16';
        ctx.lineWidth = 2;
        ctx.strokeRect(bw.x + 1, bw.y + 1, bw.w - 2, bw.h - 2);
        ctx.beginPath();
        ctx.moveTo(bw.x + 3, bw.y + 3);
        ctx.lineTo(bw.x + bw.w - 3, bw.y + bw.h - 3);
        ctx.moveTo(bw.x + bw.w - 3, bw.y + 3);
        ctx.lineTo(bw.x + 3, bw.y + bw.h - 3);
        ctx.stroke();

        // ダメージに応じたヒビ描画
        if (bw.hp < bw.maxHp) {
          ctx.strokeStyle = '#1b1109';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bw.x + bw.w * 0.3, bw.y + 4);
          ctx.lineTo(bw.x + bw.w * 0.55, bw.y + bw.h * 0.45);
          ctx.lineTo(bw.x + bw.w * 0.35, bw.y + bw.h * 0.72);
          if (bw.hp <= 1) {
            ctx.lineTo(bw.x + bw.w * 0.75, bw.y + bw.h - 4);
          }
          ctx.stroke();
        }
        // 変身中は「1HIT」ヒント表示
        if (this.player.isTransformed) {
          ctx.fillStyle = '#ffe066';
          ctx.font = 'bold 7px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('SMASH!', bw.x + bw.w / 2, bw.y - 4);
          ctx.textAlign = 'left';
        }
      }
    },

    renderOverheadBlocks() {
      for (const bl of this.stage.blocks) {
        if (bl.broken) continue;
        const bump = bl.bumpAnim > 0 ? -Math.sin((bl.bumpAnim / 0.22) * Math.PI) * 7 : 0;
        const x = Math.round(bl.x);
        const y = Math.round(bl.y + bump);

        if (bl.kind === 'brick') {
          ctx.fillStyle = '#a85a32';
          ctx.fillRect(x, y, bl.w, bl.h);
          ctx.fillStyle = '#5c2d18';
          ctx.fillRect(x, y + 8, bl.w, 2);
          ctx.fillRect(x + 8, y, 2, 9);
          ctx.fillRect(x + 4, y + 9, 2, 9);
          ctx.fillRect(x + 13, y + 9, 2, 9);
          ctx.fillStyle = '#d99164';
          ctx.fillRect(x + 1, y + 1, bl.w - 2, 2);
          ctx.strokeStyle = '#3b1c0e';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, bl.w - 1, bl.h - 1);
        } else if (bl.used) {
          ctx.fillStyle = '#6b5344';
          ctx.fillRect(x, y, bl.w, bl.h);
          ctx.strokeStyle = '#2d211a';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, bl.w - 1, bl.h - 1);
        } else {
          const pulse = Math.floor(this.time * 4) % 2 === 0 ? '#ffc93c' : '#ffae24';
          ctx.fillStyle = pulse;
          ctx.fillRect(x, y, bl.w, bl.h);
          ctx.fillStyle = '#fff3b0';
          ctx.fillRect(x + 2, y + 2, bl.w - 4, 2);
          ctx.strokeStyle = '#66380a';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, bl.w - 1, bl.h - 1);
          ctx.fillStyle = '#66380a';
          ctx.font = '900 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('?', x + bl.w / 2, y + 13);
          ctx.fillStyle = '#fffbe6';
          ctx.fillText('?', x + bl.w / 2 - 1, y + 12);
          ctx.textAlign = 'left';
        }
      }
    },

    renderArenaWalls() {
      const ar = this.activeArena;
      if (!ar) return;
      const blink = Math.floor(this.time * 8) % 2 === 0;
      const alpha = blink ? 0.72 : 0.32;
      ctx.save();
      ctx.fillStyle = `rgba(255, 62, 85, ${alpha})`;
      ctx.fillRect(ar.leftX, 0, 5, CONFIG.STAGE_HEIGHT);
      ctx.fillRect(ar.rightX - 5, 0, 5, CONFIG.STAGE_HEIGHT);
      ctx.restore();
    },

    renderCheckpoint() {
      const cp = this.stage.checkpoint;
      if (!cp) return;
      ctx.fillStyle = '#cbd5e0';
      ctx.fillRect(cp.x - 1, cp.y, 3, 54);
      ctx.fillStyle = cp.reached ? '#5ee678' : '#718096';
      ctx.beginPath();
      ctx.moveTo(cp.x + 2, cp.y + 4);
      ctx.lineTo(cp.x + 18, cp.y + 10);
      ctx.lineTo(cp.x + 2, cp.y + 16);
      ctx.closePath();
      ctx.fill();
    },

    renderMiniBoss() {
      const mb = this.stage.miniBoss;
      if (!mb || mb.defeated) return;
      const cx = Math.round(mb.x + mb.w / 2);
      const bottomY = Math.round(mb.groundY);
      const flash = mb.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0;
      const lunge = mb.attackAnim > 0 ? -Math.sin((mb.attackAnim / 0.35) * Math.PI) * 18 : 0;
      const bob = Math.sin(mb.phase) > 0.3 ? -2 : 0;

      // 頭上の「？」マーク（近づくとクイズバトル合図）
      if (this.mode === 'playing') {
        ctx.fillStyle = '#ffe066';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('?!', cx, bottomY - mb.h - 10 + bob);
        ctx.textAlign = 'left';
      }

      ctx.save();
      ctx.translate(cx + lunge, bottomY);
      ctx.scale(-1.35, 1.35);

      // 小ボスボディ（動物種に応じた色・シルエット＋金オーラ）
      ctx.fillStyle = 'rgba(255, 214, 102, 0.28)';
      ctx.fillRect(-13, -24 + bob, 26, 24);
      const bodyColor = flash ? '#fff'
        : mb.kind === 'dog' ? '#d98a3b'
        : mb.kind === 'pigeon' ? '#8c9fb5'
        : mb.kind === 'crow' ? '#252638'
        : mb.kind === 'tanuki' ? '#8a6244'
        : mb.kind === 'wolf' ? '#566485'
        : mb.kind === 'boar' ? '#63382c'
        : mb.kind === 'bossBear' ? '#3d1e29'
        : '#5e3926';
      ctx.fillStyle = bodyColor;
      ctx.fillRect(-11, -20 + bob, 22, 17);
      ctx.fillRect(3, -24 + bob, 10, 10);
      ctx.fillStyle = '#ff385c';
      ctx.fillRect(8, -21 + bob, 3, 3); // 強敵の赤い目
      // 金のミニ王冠
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(3, -28 + bob, 9, 4);
      ctx.fillRect(3, -31 + bob, 2, 3);
      ctx.fillRect(7, -32 + bob, 2, 4);
      ctx.fillRect(10, -31 + bob, 2, 3);

      ctx.restore();
    },

    renderGoal() {
      const g = this.stage.goal;
      const pulse = Math.sin(this.time * 4) * 3;
      ctx.fillStyle = '#494f6e';
      ctx.fillRect(g.x - 4, g.y + g.h - 10, g.w + 8, 10);
      ctx.fillStyle = '#8b95bf';
      ctx.fillRect(g.x - 4, g.y + g.h - 10, g.w + 8, 2);
      ctx.fillStyle = '#d9dee8';
      ctx.fillRect(g.x + 12, g.y + 4, 4, g.h - 14);

      const cx = g.x + 14;
      const cy = g.y + 10 + pulse;
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
      glow.addColorStop(0, 'rgba(255, 246, 178, 0.95)');
      glow.addColorStop(0.5, 'rgba(116, 232, 255, 0.45)');
      glow.addColorStop(1, 'rgba(116, 232, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 24, cy - 24, 48, 48);

      ctx.fillStyle = '#6ce5ff';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 10); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx, cy + 10); ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff9d6';
      ctx.fillRect(cx - 2, cy - 4, 3, 5);
    },

    renderCoins() {
      for (const c of this.stage.coins) {
        if (c.collected) continue;
        const bob = Math.round(Math.sin(this.time * 4.5 + c.phase) * 2.5);
        const x = Math.round(c.x);
        const y = Math.round(c.y + bob);
        const spinW = Math.max(2, Math.round(Math.abs(Math.cos(this.time * 4 + c.phase)) * 6));
        ctx.fillStyle = 'rgba(255, 224, 102, 0.25)';
        ctx.fillRect(x - 6, y - 6, 12, 12);
        ctx.fillStyle = '#d4861e';
        ctx.fillRect(x - Math.floor(spinW / 2) - 1, y - 5, spinW + 2, 10);
        ctx.fillStyle = '#ffe56e';
        ctx.fillRect(x - Math.floor(spinW / 2), y - 4, spinW, 8);
        if (spinW >= 4) { ctx.fillStyle = '#fff9cc'; ctx.fillRect(x - 1, y - 3, 1, 5); }
      }
    },

    renderItems() {
      for (const it of this.stage.items) {
        if (it.collected) continue;
        const x = Math.round(it.x);
        const y = Math.round(it.y + Math.sin(this.time * 4 + it.phase) * 3);
        ctx.fillStyle = it.kind === 'invincible' ? 'rgba(255,241,118,0.34)'
          : it.kind === 'oneup' ? 'rgba(141,255,154,0.3)'
          : it.kind === 'heal' ? 'rgba(255,128,171,0.3)'
          : 'rgba(124,214,255,0.28)';
        ctx.fillRect(x - 9, y - 9, 18, 18);

        if (it.kind === 'weaponA' || it.kind === 'weaponB') {
          ctx.fillStyle = '#182438';
          ctx.fillRect(x - 7, y - 7, 14, 14);
          ctx.fillStyle = it.kind === 'weaponA' ? '#4fc3f7' : '#69f0ae';
          ctx.fillRect(x - 6, y - 6, 12, 12);
          ctx.fillStyle = '#102030';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(it.kind === 'weaponA' ? '1' : '2', x, y + 3);
          ctx.textAlign = 'left';
        } else if (it.kind === 'invincible') {
          ctx.fillStyle = Math.floor(this.time * 12) % 2 === 0 ? '#fff176' : '#80f5ff';
          ctx.beginPath();
          for (let k = 0; k < 5; k++) {
            const ang = -Math.PI / 2 + (k * Math.PI * 2) / 5;
            const px = x + Math.cos(ang) * 7;
            const py = y + Math.sin(ang) * 7;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            const ang2 = ang + Math.PI / 5;
            ctx.lineTo(x + Math.cos(ang2) * 3, y + Math.sin(ang2) * 3);
          }
          ctx.closePath();
          ctx.fill();
        } else if (it.kind === 'heal') {
          ctx.fillStyle = '#331220'; ctx.fillRect(x - 6, y - 5, 12, 10);
          ctx.fillStyle = '#ff5c8a';
          ctx.fillRect(x - 5, y - 5, 4, 4); ctx.fillRect(x + 1, y - 5, 4, 4);
          ctx.fillRect(x - 5, y - 2, 10, 4); ctx.fillRect(x - 3, y + 2, 6, 2); ctx.fillRect(x - 1, y + 4, 2, 1);
          ctx.fillStyle = '#ffc2d4'; ctx.fillRect(x - 4, y - 4, 2, 2);
        } else if (it.kind === 'oneup') {
          ctx.fillStyle = '#12331b'; ctx.fillRect(x - 7, y - 6, 14, 12);
          ctx.fillStyle = '#5ee678'; ctx.fillRect(x - 6, y - 5, 12, 10);
          ctx.fillStyle = '#0e2915';
          ctx.font = 'bold 7px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('1U', x, y + 3);
          ctx.textAlign = 'left';
        }
      }
    },

    renderEnemyProjectiles() {
      for (const ep of this.enemyProjectiles) {
        const x = Math.round(ep.x);
        const y = Math.round(ep.y);
        // 鳥のフン（白いしずく型・黒フチで視認性高く）
        ctx.fillStyle = '#2d3748';
        ctx.fillRect(x - 3, y - 4, 6, 7);
        ctx.fillStyle = ep.color;
        ctx.fillRect(x - 2, y - 3, 4, 5);
        ctx.fillStyle = '#cbd5e0';
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    },

    renderProjectiles() {
      for (const pr of this.projectiles) {
        const x = Math.round(pr.x);
        const y = Math.round(pr.y);
        if (pr.kind === 'slingshot') {
          ctx.fillStyle = '#3d4559'; ctx.fillRect(x - 3, y - 3, 6, 6);
          ctx.fillStyle = '#d8dee9'; ctx.fillRect(x - 2, y - 2, 4, 4);
        } else if (pr.kind === 'boomerang') {
          ctx.save(); ctx.translate(x, y); ctx.rotate(this.time * 18);
          ctx.fillStyle = '#256b8c'; ctx.fillRect(-6, -2, 12, 4);
          ctx.fillStyle = '#6ce5ff'; ctx.fillRect(-5, -1, 10, 2); ctx.fillRect(-2, -5, 4, 4);
          ctx.restore();
        } else if (pr.kind === 'bubble') {
          ctx.strokeStyle = '#9ef2ff'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(190, 248, 255, 0.35)'; ctx.fill();
          ctx.fillStyle = '#fff'; ctx.fillRect(x - 2, y - 3, 2, 2);
        } else if (pr.kind === 'marble') {
          ctx.fillStyle = '#247a52'; ctx.fillRect(x - 3, y - 3, 6, 6);
          ctx.fillStyle = '#98ffbe'; ctx.fillRect(x - 2, y - 2, 4, 4);
          ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 2, 1, 1);
        }
      }
    },

    renderEnemies() {
      for (const e of this.stage.enemies) {
        if (!e.alive && e.deadTimer <= 0) continue;
        const x = Math.round(e.x);
        const y = Math.round(e.y);
        const cx = x + e.w / 2;

        if (Assets.hasEnemy(e.kind)) {
          const cfg = CONFIG.ASSETS.enemies[e.kind === 'bossBear' ? 'bear' : e.kind];
          const img = Assets.enemyImages[e.kind === 'bossBear' ? 'bear' : e.kind];
          ctx.save();
          ctx.translate(cx, y + e.h);
          ctx.scale(e.facing * (e.boss ? 1.4 : 1), e.boss ? 1.4 : 1);
          ctx.drawImage(img, 0, 0, cfg.frameWidth, cfg.frameHeight, -cfg.frameWidth / 2, -cfg.frameHeight, cfg.frameWidth, cfg.frameHeight);
          ctx.restore();
          continue;
        }

        if (e.kind !== 'pigeon' && e.kind !== 'crow') {
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(x + 1, y + e.h - 2, e.w - 2, 3);
        }

        ctx.save();
        ctx.translate(cx, y + e.h);
        ctx.scale(e.facing, e.alive ? 1 : 0.45);
        const flash = e.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0;
        const bob = e.alive && Math.sin(e.phase) > 0.4 ? -1 : 0;

        if (e.kind === 'mouse') {
          ctx.fillStyle = flash ? '#fff' : '#8c8f99';
          ctx.fillRect(-7, -8 + bob, 14, 7); ctx.fillRect(4, -7 + bob, 5, 4);
          ctx.fillStyle = '#e098a8';
          ctx.fillRect(-10, -5 + bob, 4, 2); ctx.fillRect(-2, -11 + bob, 4, 3);
          ctx.fillStyle = '#181822'; ctx.fillRect(4, -6 + bob, 2, 2);
        } else if (e.kind === 'dog') {
          ctx.fillStyle = flash ? '#fff' : (e.aiState === 'dash' ? '#e88b3a' : '#c98e4b');
          ctx.fillRect(-9, -11 + bob, 18, 8); ctx.fillRect(4, -15 + bob, 8, 8);
          ctx.fillStyle = '#75461f';
          ctx.fillRect(3, -16 + bob, 3, 5); ctx.fillRect(-8, -4, 3, 4); ctx.fillRect(5, -4, 3, 4);
          ctx.fillStyle = '#181822'; ctx.fillRect(9, -13 + bob, 2, 2);
        } else if (e.kind === 'tanuki') {
          if (e.aiState === 'curl') {
            ctx.fillStyle = '#6b4f3a'; ctx.fillRect(-9, -13, 18, 12);
            ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 1.5; ctx.strokeRect(-10, -14, 20, 14);
            ctx.fillStyle = '#3d2a1c'; ctx.fillRect(-6, -10, 12, 3);
          } else {
            ctx.fillStyle = flash ? '#fff' : '#8c694c'; ctx.fillRect(-9, -14 + bob, 18, 12);
            ctx.fillStyle = '#3b291c'; ctx.fillRect(2, -12 + bob, 6, 4); ctx.fillRect(-13, -8 + bob, 5, 4);
            ctx.fillStyle = '#fff'; ctx.fillRect(5, -11 + bob, 2, 2);
            ctx.fillStyle = '#241812'; ctx.fillRect(-7, -3, 4, 3); ctx.fillRect(3, -3, 4, 3);
          }
        } else if (e.kind === 'wolf') {
          ctx.fillStyle = flash ? '#fff' : '#5e6b85';
          ctx.fillRect(-10, -12 + bob, 20, 9); ctx.fillRect(4, -17 + bob, 9, 8); ctx.fillRect(4, -20 + bob, 3, 4);
          ctx.fillStyle = '#cfd8e8'; ctx.fillRect(-12, -11 + bob, 4, 3);
          ctx.fillStyle = '#ffeb7a'; ctx.fillRect(9, -14 + bob, 2, 2);
          ctx.fillStyle = '#333b4d'; ctx.fillRect(-8, -4, 4, 4); ctx.fillRect(5, -4, 4, 4);
        } else if (e.kind === 'boar') {
          ctx.fillStyle = flash ? '#fff' : (e.aiState === 'windup' ? '#ff6f5e' : '#5e3c2c');
          ctx.fillRect(-12, -15 + bob, 24, 13);
          ctx.fillStyle = '#3b2319'; ctx.fillRect(-6, -18 + bob, 12, 4);
          ctx.fillStyle = '#fff6d6'; ctx.fillRect(10, -7 + bob, 4, 3);
          ctx.fillStyle = '#ff5252'; ctx.fillRect(7, -12 + bob, 2, 2);
          ctx.fillStyle = '#2e1a12'; ctx.fillRect(-9, -3, 4, 3); ctx.fillRect(5, -3, 4, 3);
        } else if (e.kind === 'bear' || e.kind === 'bossBear') {
          const sc = e.boss ? 1.38 : 1;
          ctx.scale(sc, sc);
          ctx.fillStyle = flash ? '#fff' : (e.boss ? '#3a1f28' : '#543524');
          ctx.fillRect(-14, -26 + bob, 28, 22);
          ctx.fillRect(-10, -31 + bob, 20, 10);
          ctx.fillRect(-11, -34 + bob, 5, 4);
          ctx.fillRect(5, -34 + bob, 5, 4);
          ctx.fillStyle = e.boss ? '#6e3a42' : '#876148';
          ctx.fillRect(-8, -18 + bob, 16, 11);
          ctx.fillRect(5, -26 + bob, 6, 4);
          ctx.fillStyle = e.boss ? '#ff385c' : '#18100c';
          ctx.fillRect(5, -28 + bob, 2, 2);
          ctx.fillRect(-11, -5, 6, 5);
          ctx.fillRect(5, -5, 6, 5);
          if (e.boss) {
            // 金の王冠
            ctx.fillStyle = '#ffe066';
            ctx.fillRect(-6, -37 + bob, 12, 4);
            ctx.fillRect(-6, -40 + bob, 3, 3);
            ctx.fillRect(-1, -41 + bob, 3, 4);
            ctx.fillRect(3, -40 + bob, 3, 3);
          }
        } else if (e.kind === 'pigeon') {
          const wingY = Math.sin(e.phase * 2.2) > 0 ? -12 : -5;
          ctx.fillStyle = flash ? '#fff' : '#9aa7b8'; ctx.fillRect(-8, -10, 16, 8);
          ctx.fillStyle = '#5c6b7e'; ctx.fillRect(-4, wingY, 8, 5);
          ctx.fillStyle = '#f2b84b'; ctx.fillRect(7, -8, 4, 2);
          ctx.fillStyle = '#1a1f2c'; ctx.fillRect(4, -9, 2, 2);
        } else if (e.kind === 'crow') {
          const wingY = e.aiState === 'dive' ? -14 : (Math.sin(e.phase * 2.5) > 0 ? -14 : -4);
          ctx.fillStyle = flash ? '#fff' : '#1f202c'; ctx.fillRect(-9, -11, 18, 9);
          ctx.fillStyle = '#383a52'; ctx.fillRect(-5, wingY, 10, 6);
          ctx.fillStyle = '#ff6b6b'; ctx.fillRect(5, -9, 2, 2);
          ctx.fillStyle = '#70748c'; ctx.fillRect(8, -8, 4, 3);
        }

        ctx.restore();

        if (e.alive && !e.boss && e.maxHp > 1 && e.hp < e.maxHp) {
          const bw = Math.min(26, e.w);
          const bx = Math.round(cx - bw / 2);
          const by = y - 6;
          ctx.fillStyle = '#1a1a2e'; ctx.fillRect(bx, by, bw, 3);
          ctx.fillStyle = '#ff6b81'; ctx.fillRect(bx, by, Math.max(1, Math.round((bw * e.hp) / e.maxHp)), 3);
        }
      }
    },

    renderEndingScene() {
      const ec = ui.endingCanvas;
      if (!ec) return;
      const ectx = ec.getContext('2d');
      const W = ec.width;
      const H = ec.height;
      ectx.imageSmoothingEnabled = false;

      const sky = ectx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0a1026');
      sky.addColorStop(0.65, '#2d3b75');
      sky.addColorStop(1, '#f2b885');
      ectx.fillStyle = sky;
      ectx.fillRect(0, 0, W, H);

      // きらめく星
      for (let i = 0; i < 42; i++) {
        const sx = (i * 59) % W;
        const sy = 8 + ((i * 23) % 72);
        ectx.fillStyle = Math.sin(this.time * 3 + i) > 0 ? '#fff9d6' : 'rgba(255,249,214,0.35)';
        ectx.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
      }

      // 大きな朝日・満月
      ectx.fillStyle = '#fff5cf';
      ectx.beginPath();
      ectx.arc(240, 86, 26, 0, Math.PI * 2);
      ectx.fill();

      // 地面
      ectx.fillStyle = '#2d6a3b';
      ectx.fillRect(0, 108, W, H - 108);
      ectx.fillStyle = '#6fd16a';
      ectx.fillRect(0, 108, W, 3);

      // 2人の主人公（壱織と天響）が並んで歩いて喜ぶ！
      const hop1 = Math.abs(Math.sin(this.time * 5.2)) * 8;
      const hop2 = Math.abs(Math.sin(this.time * 5.2 + 0.9)) * 8;
      drawCharacterSprite(ectx, 'boy', {
        x: 204, y: Math.round(112 - hop1), facing: 1, grounded: hop1 < 1,
        vx: 70, animTime: this.time * 1.1, scale: 1.45, time: this.time,
      });
      drawCharacterSprite(ectx, 'girl', {
        x: 276, y: Math.round(112 - hop2), facing: -1, grounded: hop2 < 1,
        vx: 70, animTime: this.time * 1.1 + 0.5, scale: 1.45, time: this.time,
      });

      // 周囲に浮かぶ星・ハート
      ectx.font = 'bold 12px sans-serif';
      ectx.textAlign = 'center';
      for (let k = 0; k < 6; k++) {
        const px = 140 + k * 40 + Math.sin(this.time * 2 + k) * 6;
        const py = 36 + ((k * 17) % 34) + Math.cos(this.time * 3 + k) * 6;
        ectx.fillStyle = k % 2 === 0 ? '#ffe066' : '#ff8ec6';
        ectx.fillText(k % 2 === 0 ? '★' : '♥', px, py);
      }
      ectx.textAlign = 'left';
    },

    renderPlayer() {
      const p = this.player;
      if (p.invincibleTimer > 0 && p.starTimer <= 0 && Math.floor(this.time * 18) % 2 === 0) return;
      // 無敵残り2秒で点滅警告
      if (p.starTimer > 0 && p.starTimer <= 2.0 && Math.floor(this.time * 14) % 2 === 0) return;
      const cx = Math.round(p.x + p.w / 2) + (this.quiz.playerAttackAnim > 0 ? Math.round(Math.sin((this.quiz.playerAttackAnim / 0.35) * Math.PI) * 18) : 0);
      const bottomY = Math.round(p.y + p.h);
      if (p.grounded) { ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.fillRect(Math.round(p.x) - 1, bottomY - 2, p.w + 2, 3); }

      // 無敵変身中のオーラ＆専用スプライト描画
      const transformKey = p.charId === 'boy' ? 'boyTransform' : 'girlTransform';
      const hasTransformSheet = Assets.has(transformKey);

      if (p.isTransformed && p.starTimer > 0) {
        // 残り2秒はキャラ＆エフェクトを点滅させて終了合図
        const isEndingBlink = p.starTimer <= 2.0 && Math.floor(this.time * 14) % 2 === 0;
        if (!isEndingBlink) {
          ctx.save();
          ctx.translate(cx, bottomY - 16);
          if (p.charId === 'boy') {
            // 壱織（ドクターイエロー）：黄色＆水色の電撃オーラと稲妻スパーク
            ctx.fillStyle = 'rgba(255, 224, 51, 0.22)';
            ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = Math.floor(this.time * 20) % 2 === 0 ? '#7ae7ff' : '#fff5a6';
            ctx.lineWidth = 1.5;
            for (let k = 0; k < 3; k++) {
              const ang = this.time * 7 + (k * Math.PI * 2) / 3;
              const rx = Math.cos(ang) * 19;
              const ry = Math.sin(ang) * 15;
              ctx.beginPath();
              ctx.moveTo(rx - 3, ry - 4);
              ctx.lineTo(rx + 2, ry);
              ctx.lineTo(rx - 2, ry + 4);
              ctx.stroke();
            }
          } else {
            // 天響（魔法少女）：ピンク＆金の光オーラ＋星とハートが回転
            ctx.fillStyle = 'rgba(255, 160, 224, 0.26)';
            ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
            ctx.font = 'bold 8px sans-serif';
            ctx.textAlign = 'center';
            for (let k = 0; k < 4; k++) {
              const ang = this.time * 5 + (k * Math.PI) / 2;
              const rx = Math.cos(ang) * 20;
              const ry = Math.sin(ang) * 14;
              ctx.fillStyle = k % 2 === 0 ? '#ffe066' : '#ff8ec6';
              ctx.fillText(k % 2 === 0 ? '★' : '♥', rx, ry + 3);
            }
            ctx.textAlign = 'left';
          }
          ctx.restore();
        }

        if (hasTransformSheet) {
          const wDef = this.getCurrentWeapon();
          drawCharacterSprite(ctx, p.charId, {
            x: cx, y: bottomY, facing: p.facing, grounded: p.grounded,
            vx: p.vx, vy: p.vy, animTime: p.animTime,
            attacking: p.attackTimer > 0,
            attackProgress: p.attackTimer > 0 ? (1 - p.attackTimer / wDef.duration) : 0,
            hurting: false,
            transformed: true,
            scale: 1, time: this.time,
          });
          // 武器攻撃の軌跡も引き続き描画
          if (p.attackTimer > 0 && p.activeMeleeWeapon) {
            const prog = 1 - p.attackTimer / wDef.duration;
            ctx.save();
            ctx.translate(cx + p.facing * 8, bottomY - 12);
            ctx.scale(p.facing, 1);
            if (p.activeMeleeWeapon === 'stick') {
              ctx.rotate(-0.8 + prog * 1.6);
              ctx.fillStyle = '#ffe033'; ctx.fillRect(0, -3, 22, 6);
              ctx.fillStyle = '#7ae7ff'; ctx.fillRect(1, -2, 20, 3);
            } else {
              ctx.strokeStyle = `rgba(255, 142, 198, ${(1 - prog * 0.5).toFixed(2)})`;
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.arc(4, -2, 22, -Math.PI * 0.72, Math.PI * 0.35); ctx.stroke();
              ctx.strokeStyle = '#fff5fa'; ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.arc(4, -2, 19, -Math.PI * 0.65, Math.PI * 0.30); ctx.stroke();
            }
            ctx.restore();
          }
          return;
        }

        // フォールバック（万が一変身シートが読めなかった場合）
        ctx.save();
        ctx.translate(cx, bottomY);
        ctx.scale(p.facing, 1);
        ctx.fillStyle = p.charId === 'boy' ? '#ffe033' : '#ff85c8';
        ctx.fillRect(-10, -22, 20, 20);
        ctx.restore();
        return;
      }

      const wDef = this.getCurrentWeapon();
      const isHurting = this.mode === 'dying' || (
        this.mode === 'playing' &&
        p.invincibleTimer > 0 &&
        p.starTimer <= 0 &&
        p.invincibleTimer > CONFIG.PHYSICS.HURT_INVINCIBLE_TIME - 0.55
      );
      drawCharacterSprite(ctx, p.charId, {
        x: cx, y: bottomY, facing: p.facing, grounded: p.grounded,
        vx: p.vx, vy: p.vy, animTime: p.animTime,
        attacking: p.attackTimer > 0,
        attackProgress: p.attackTimer > 0 ? (1 - p.attackTimer / wDef.duration) : 0,
        hurting: isHurting,
        starTint: null, scale: 1, time: this.time,
      });

      if (p.attackTimer > 0 && p.activeMeleeWeapon) {
        const wDef = this.getCurrentWeapon();
        const prog = 1 - p.attackTimer / wDef.duration;
        ctx.save();
        ctx.translate(cx + p.facing * 8, bottomY - 12);
        ctx.scale(p.facing, 1);
        if (p.activeMeleeWeapon === 'stick') {
          ctx.rotate(-0.8 + prog * 1.6);
          ctx.fillStyle = '#5c391a'; ctx.fillRect(0, -3, 20, 6);
          ctx.fillStyle = '#d49a57'; ctx.fillRect(1, -2, 18, 3);
        } else {
          ctx.strokeStyle = `rgba(255, 142, 198, ${(1 - prog * 0.5).toFixed(2)})`;
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(4, -2, 22, -Math.PI * 0.72, Math.PI * 0.35); ctx.stroke();
          ctx.strokeStyle = '#fff5fa'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(4, -2, 19, -Math.PI * 0.65, Math.PI * 0.30); ctx.stroke();
        }
        ctx.restore();
      }
    },

    renderParticles() {
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.globalAlpha = 1;
    },

    renderPopups() {
      // システム通知ポップアップ
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      for (const pop of this.popups) {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = '#0d1020'; ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
        ctx.fillStyle = pop.color; ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
      }
      // 放物線ダメージ数値ポップアップ（黒フチ付き）
      for (const dp of this.damagePopups) {
        ctx.globalAlpha = Math.max(0, Math.min(1, (dp.life / dp.maxLife) * 1.4));
        ctx.font = `900 ${dp.size}px monospace`;
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#0a0b14';
        ctx.strokeText(dp.text, Math.round(dp.x), Math.round(dp.y));
        ctx.fillStyle = dp.color;
        ctx.fillText(dp.text, Math.round(dp.x), Math.round(dp.y));
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    },

    renderAtmosphereVignette(W, H) {
      const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.32, W / 2, H / 2, W * 0.62);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(8,10,22,0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    },

    renderCanvasHUD() {
      const p = this.player;
      const wDef = this.getCurrentWeapon();

      // HPハート
      for (let i = 0; i < p.maxHp; i++) {
        const hx = 10 + i * 12;
        const hy = 8;
        ctx.fillStyle = '#1b1024';
        ctx.fillRect(hx + 1, hy, 3, 2); ctx.fillRect(hx + 5, hy, 3, 2);
        ctx.fillRect(hx, hy + 1, 9, 4); ctx.fillRect(hx + 1, hy + 5, 7, 2); ctx.fillRect(hx + 3, hy + 7, 3, 1);
        ctx.fillStyle = i < p.hp ? '#ff5c77' : '#4b455e';
        ctx.fillRect(hx + 1, hy + 1, 3, 3); ctx.fillRect(hx + 5, hy + 1, 3, 3);
        ctx.fillRect(hx + 1, hy + 3, 7, 2); ctx.fillRect(hx + 2, hy + 5, 5, 1); ctx.fillRect(hx + 4, hy + 6, 1, 1);
      }

      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#141729'; ctx.fillText(`1UP:${this.lives}`, 51, 16);
      ctx.fillStyle = '#8dff9a'; ctx.fillText(`1UP:${this.lives}`, 50, 15);

      ctx.fillStyle = '#ffe56e'; ctx.fillRect(92, 8, 6, 7);
      ctx.fillStyle = '#d4861e'; ctx.fillRect(94, 10, 2, 3);
      ctx.fillStyle = '#141729'; ctx.fillText(`x${this.collectedCoins} ${this.score}`, 101, 16);
      ctx.fillStyle = '#fff5cf'; ctx.fillText(`x${this.collectedCoins} ${this.score}`, 100, 15);

      // ステージ番号ラベル（上部中央付近）
      ctx.fillStyle = 'rgba(12,18,34,0.68)';
      ctx.fillRect(190, 6, 106, 13);
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe28a';
      ctx.fillText(`ST${this.stage.id} ${this.stage.name}`, 243, 16);
      ctx.textAlign = 'left';

      // 現在の武器バッジ
      ctx.fillStyle = 'rgba(12, 18, 34, 0.72)';
      ctx.fillRect(10, 21, 78, 13);
      ctx.fillStyle = wDef.color;
      ctx.fillRect(10, 21, 3, 13);
      ctx.font = 'bold 8px sans-serif';
      ctx.fillStyle = '#fff8e7';
      ctx.fillText(`${wDef.icon} ${wDef.name}`, 16, 31);

      if (p.starTimer > 0) {
        const ratio = p.starTimer / CONFIG.PHYSICS.STAR_INVINCIBLE_TIME;
        ctx.fillStyle = 'rgba(12, 18, 34, 0.78)';
        ctx.fillRect(94, 22, 66, 10);
        ctx.fillStyle = Math.floor(this.time * 12) % 2 === 0 ? '#fff176' : '#80f5ff';
        ctx.fillRect(96, 24, Math.max(1, Math.round(62 * ratio)), 6);
      }

      // ロック戦闘中のウェーブ表示
      if (this.activeArena) {
        const ar = this.activeArena;
        const leftCount = ar.waveEnemies.filter((e) => e.alive).length;
        ctx.fillStyle = 'rgba(128, 18, 36, 0.85)';
        ctx.fillRect(160, 22, 160, 15);
        ctx.fillStyle = '#ffe066';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`WAVE ${ar.waveIndex + 1}/${ar.waves.length}  残り ${leftCount}`, 240, 33);
        ctx.textAlign = 'left';
      } else if (this.goArrowTimer > 0 && Math.floor(this.time * 7) % 2 === 0) {
        // ロック解除後の「GO >>」点滅表示
        ctx.fillStyle = 'rgba(16, 48, 30, 0.82)';
        ctx.fillRect(380, 118, 86, 26);
        ctx.fillStyle = '#78ffaa';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GO >>', 423, 136);
        ctx.textAlign = 'left';
      }

      // 中ボス（BOSS BEAR）HPバー（画面上部中央に大きく表示）
      const boss = this.stage.enemies.find((e) => e.boss && e.alive);
      if (boss && Math.abs(p.x - boss.x) < 460) {
        ctx.fillStyle = 'rgba(12,14,28,0.86)';
        ctx.fillRect(136, 26, 208, 16);
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 1;
        ctx.strokeRect(136.5, 26.5, 207, 15);
        ctx.fillStyle = '#ff385c';
        ctx.fillRect(140, 30, Math.max(1, Math.round((200 * boss.hp) / boss.maxHp)), 8);
        ctx.fillStyle = '#ffe066';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`BOSS ${boss.hp}/${boss.maxHp}`, 240, 37);
        ctx.textAlign = 'left';
      }
    },

    renderDebug() {
      const p = this.player;
      const wDef = this.getCurrentWeapon();
      const aliveEnemies = this.stage.enemies.filter((e) => e.alive).length;
      ui.debugOverlay.textContent =
        `FPS : ${this.fpsSmooth.toFixed(1)}\n` +
        `STG : ${this.stage.id}/${STAGES.length} (${this.stage.theme})\n` +
        `MODE: ${this.mode}\n` +
        `CHAR: ${p.charId} / ${wDef.name}(${p.weaponIndex})\n` +
        `POS : ${p.x.toFixed(1)}, ${p.y.toFixed(1)}\n` +
        `GND : ${p.grounded ? 'YES' : 'NO'} (cy:${Math.max(0, p.coyoteTimer).toFixed(2)})\n` +
        `LIFE: ${this.lives} HP:${p.hp} STAR:${p.starTimer.toFixed(1)}\n` +
        `ENM : ${aliveEnemies}/${this.stage.enemies.length} PRJ:${this.projectiles.length}\n` +
        `INP : ${Input.getDebugString()}`;
    },
  };

  Game.init();
})();
