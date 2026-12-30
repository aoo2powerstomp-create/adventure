(() => {
  'use strict';

  /* =====================================================================
     SE（効果音）ファイルパス ＆ 個別ボリューム設定
     =====================================================================
     音量バランスを調整したい場合は SE_VOLUMES の値（0.0 〜 1.0）を変更してください。
     ※ ファイルの読み込みやデコードに失敗してもゲームは停止しません。
  */
  const SE_FILES = {
    harisen:     'assets/sound/fx/FX_attack_harisen.mp.mp3',
    slingshot:   'assets/sound/fx/FX_attack_slingshot.mp3',
    stick:       'assets/sound/fx/FX_attack_stick.mp3',
    breakWall:   'assets/sound/fx/FX_block_break.mp3',
    cursor:      'assets/sound/fx/FX_cursor.mp3',
    enemyDefeat: 'assets/sound/fx/FX_enemy_dead.mp3',
    enemyHit:    'assets/sound/fx/FX_enemy_hit.mp3',
    coin:        'assets/sound/fx/FX_get_coin.mp3',
    jump:        'assets/sound/fx/FX_jump.mp3',
    hurt:        'assets/sound/fx/FX_player_damage.mp3',
    playerDead:  'assets/sound/fx/FX_player_dead.mp3',
    correct:     'assets/sound/fx/FX_quiz_correct.mp3',
    wrong:       'assets/sound/fx/FX_quiz_wrong.mp3',
    select:      'assets/sound/fx/FX_select.mp3',
  };

  const BGM_VOLUME = 0.40;

  const SE_VOLUMES = {
    harisen:     0.95,
    slingshot:   0.85,
    stick:       0.90,
    breakWall:   0.70,
    cursor:      0.65,
    enemyDefeat: 0.70,
    enemyHit:    0.85,
    coin:        0.85,
    jump:        0.75,
    hurt:        0.95,
    playerDead:  1.00,
    correct:     1.00,
    wrong:       0.95,
    select:      0.85,
  };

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
      INITIAL_HP: 3,
      MAX_HP: 5,
    },

    // キャラクター定義（2キャラ × 3武器: 役割・ダメージ差を明確化）
    CHARACTERS: {
      boy: {
        id: 'boy',
        label: 'BOY',
        name: '壱織',
        weapons: [
          { id: 'colorbat', name: 'カラーバット', icon: '▮', color: '#ff5252', type: 'melee', duration: 0.40, cooldown: 0.42, damage: 1 },
          { id: 'harisen', name: 'ハリセン', icon: '扇', color: '#ffd166', type: 'meleeWide', duration: 0.40, cooldown: 0.42, damage: 2 },
          { id: 'slingshot', name: 'パチンコ', icon: '●', color: '#facc15', type: 'slingshot', duration: 0.34, cooldown: 0.36, damage: 3 },
        ],
      },
      girl: {
        id: 'girl',
        label: 'GIRL',
        name: '天響',
        weapons: [
          { id: 'ribbon', name: 'リボン', icon: '〜', color: '#ff8ec6', type: 'meleeWide', duration: 0.42, cooldown: 0.44, damage: 1 },
          { id: 'harisen', name: 'ハリセン', icon: '扇', color: '#ffd166', type: 'meleeWide', duration: 0.40, cooldown: 0.42, damage: 2 },
          { id: 'slingshot', name: 'パチンコ', icon: '●', color: '#facc15', type: 'slingshot', duration: 0.34, cooldown: 0.36, damage: 3 },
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
        src: 'assets/character/amane_change_sheet_blue.png',
        cols: 6,
        rows: 5,
        drawHeight: 54,
        rowsMap: { idle: 0, walk: 1, jump: 2, attack: 3, damage: 4 },
      },
      // 変身カットイン演出アニメ（6列×2行・全12コマ）
      boyTransformAnim: {
        enabled: true,
        src: 'assets/character/iori_changetohelo.png',
        cols: 6,
        rows: 2,
      },
      girlTransformAnim: {
        enabled: true,
        src: 'assets/character/amane_changetohelo_sheet.png',
        cols: 6,
        rows: 2,
      },
      // パチンコ攻撃専用モーション（6コマ横並び）
      boyPachinko: {
        enabled: true,
        src: 'assets/character/iori_pachinko.png',
        cols: 6,
        rows: 1,
        drawHeight: 46,
      },
      girlPachinko: {
        enabled: true,
        src: 'assets/character/amane_pachinko.png',
        cols: 6,
        rows: 1,
        drawHeight: 50,
      },
      // 変身後の攻撃専用モーション（6コマ横並び）
      boyHeloAttack: {
        enabled: true,
        src: 'assets/character/iori_heloattack.png',
        cols: 6,
        rows: 1,
        drawHeight: 48,
      },
      girlHeloAttack: {
        enabled: true,
        src: 'assets/character/amane_heloattack.png',
        cols: 6,
        rows: 1,
        drawHeight: 54,
      },
      // ハリセン攻撃専用モーション（6コマ横並び）
      boyHarisen: {
        enabled: true,
        src: 'assets/character/iori_harisen.png',
        cols: 6,
        rows: 1,
        drawHeight: 52,
      },
      girlHarisen: {
        enabled: true,
        src: 'assets/character/amane_harisen.png',
        cols: 6,
        rows: 1,
        drawHeight: 57,
      },
      // フィールドアイテム・足場・ギミック画像
      itemChange:  { enabled: true, src: 'assets/item/changeitem.png' },
      itemSwitch:  { enabled: true, src: 'assets/item/switch.png' },
      itemWeapon:  { enabled: true, src: 'assets/item/wepon.png' },
      itemBlock1:  { enabled: true, src: 'assets/item/fieldblock1.png' },
      itemBlock2:  { enabled: true, src: 'assets/item/fieldblock2.png' },
      itemBar:     { enabled: true, src: 'assets/item/bar.png' },
      // ストーリー演出用背景・乗り物画像
      storyHome:       { enabled: true, src: 'assets/background/home.jpeg' },
      storyBusStation: { enabled: true, src: 'assets/background/busstation.jpeg' },
      storyStation:    { enabled: true, src: 'assets/background/station.jpeg' },
      storyBus:        { enabled: true, src: 'assets/background/bus.png' },
      storyTrain:      { enabled: true, src: 'assets/background/train.png' },
      // クリアポータル（5列×2行・全10コマアニメ）
      goalPortal:      { enabled: true, src: 'assets/background/potal.png', cols: 5, rows: 2 },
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

      stage11Far:    { enabled: true, src: 'assets/background/Last_stage.jpeg' },
      enemies: {
        mouse:  { enabled: true, src: 'assets/character/enemy_mouse.png',  cols: 3, drawHeight: 34, bottomPad: 0.23, frames: { walk0: 0, walk1: 1, hurt: 2 } },
        pigeon: { enabled: true, src: 'assets/character/enemy_pigeon.png', cols: 2, drawHeight: 32, bottomPad: 0,    frames: { fly0: 0, fly1: 1 } },
        crow:   { enabled: true, src: 'assets/character/enemy_crow.png',   cols: 3, drawHeight: 34, bottomPad: 0,    frames: { fly0: 0, fly1: 1, dive: 2 } },
        bat:    { enabled: true, src: 'assets/character/enemy_bat.png',    cols: 3, drawHeight: 32, bottomPad: 0,    frames: { fly0: 0, fly1: 1, dive: 2 } },
        dog:    { enabled: true, src: 'assets/character/enemy_dog.png',    cols: 6, drawHeight: 63, bottomPad: 0.19, frames: { walk: [0, 1, 2], dash: [3, 4], defeat: 5 } },
        tanuki: { enabled: true, src: 'assets/character/enemy_tanuki.png', cols: 3, drawHeight: 44, bottomPad: 0.23, frames: { walk0: 0, walk1: 1, curl: 2 } },
        itachi: { enabled: true, src: 'assets/character/enemy_itachi.png', cols: 3, drawHeight: 42, bottomPad: 0.23, frames: { walk0: 0, walk1: 1, dash: 2 } },
        wolf:   { enabled: true, src: 'assets/character/enemy_wolf.png',   cols: 6, drawHeight: 63, bottomPad: 0.19, frames: { walk: [0, 1], dash: [3, 4], defeat: 5 } },
        sika:   { enabled: true, src: 'assets/character/enemy_sika.png',   cols: 7, drawHeight: 78, bottomPad: 0.19, frames: { walk: [0, 1, 2, 3], dash: [4, 5], defeat: 6 } },
        boar:   { enabled: true, src: 'assets/character/enemy_boar.png',   cols: 6, drawHeight: 87, bottomPad: 0.19, frames: { walk: [0, 1, 2], dash: [3, 4], defeat: 5 } },
        snake:  { enabled: true, src: 'assets/character/enemy_snake.png',  cols: 3, drawHeight: 46, bottomPad: 0.21, frames: { walk0: 0, walk1: 1, lunge: 2 } },
        bear:   { enabled: true, src: 'assets/character/enemy_bear.png',   cols: 7, drawHeight: 62, bottomPad: 0.18, walkFps: 3.5, frames: { walk: [0, 1, 2, 3], dash: [4, 5], defeat: 6 } },
        turtle: { enabled: true, src: 'assets/character/tatol.png',        cols: 8, drawHeight: 42, bottomPad: 0.14, walkFps: 4.5, frames: { walk: [0, 1, 2], guard: [3, 4, 5], defeat: [6, 7] } },
        monkey: { enabled: true, src: 'assets/character/monky.png',        cols: 1, drawHeight: 42, bottomPad: 0.04 },
        lastBoss1: { enabled: true, src: 'assets/character/enemy_boss_1.png', cols: 1, drawHeight: 54, bottomPad: 0.02 },
        lastBoss2: { enabled: true, src: 'assets/character/enemy_boss_2.png', cols: 1, drawHeight: 54, bottomPad: 0.02 },
      },
      miniBosses: {
        1:  { enabled: true, src: 'assets/character/Stage1_boss_stand.png',  cols: 5, drawHeight: 128, bottomPad: 0.026 },
        2:  { enabled: true, src: 'assets/character/Stage2_boss_stand.png',  cols: 5, drawHeight: 136, bottomPad: 0.095 },
        3:  { enabled: true, src: 'assets/character/Stage3_boss_stand.png',  cols: 5, drawHeight: 140, bottomPad: 0.085 },
        4:  { enabled: true, src: 'assets/character/Stage4_boss_stand.png',  cols: 5, drawHeight: 116, bottomPad: 0.017 },
        5:  { enabled: true, src: 'assets/character/Stage5_boss_stand.png',  cols: 5, drawHeight: 140, bottomPad: 0.065 },
        6:  { enabled: true, src: 'assets/character/Stage6_boss_stand.png',  cols: 5, drawHeight: 118, bottomPad: 0.085 },
        7:  { enabled: true, src: 'assets/character/Stage7_boss_stand.png',  cols: 5, drawHeight: 140, bottomPad: 0.075 },
        8:  { enabled: true, src: 'assets/character/Stage8_boss_stand.png',  cols: 5, drawHeight: 148, bottomPad: 0.006 },
        9:  { enabled: true, src: 'assets/character/Stage9_boss_stand.png',  cols: 5, drawHeight: 156, bottomPad: 0.016 },
        10: { enabled: true, src: 'assets/character/Stage10_boss_stand.png', cols: 5, drawHeight: 108, bottomPad: 0.009 },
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

  // ステージ1（5200px・約3分・ギミック全部盛り）と同等クオリティでステージ2〜10を構築
  const buildFullStage = (cfg) => {
    const id = cfg.id;
    const alt = (id % 2 === 0) ? -4 : 0; // ステージごとに足場の高さを微変化
    const swCol = cfg.switchColor || '#ff4d6d';
    const swLabel = cfg.switchLabel || 'A';
    const swId = `sw_${id}`;
    const shId = `sh_${id}`;

    const solids = [
      // 序盤（0..1180）
      { x: 0, y: 224, w: 1180, h: 46, kind: 'ground' },
      { x: 210, y: 182 + alt, w: 88, h: 12, kind: 'platform' },
      { x: 320, y: 142 + alt, w: 84, h: 12, kind: 'platform' },
      { x: 750, y: 158 - alt, w: 100, h: 12, kind: 'platform' },
      { x: 846, y: 182, w: 72, h: 12, kind: 'platform' }, // 高台への登り足場
      { x: 900, y: 118 - alt, w: 92, h: 12, kind: 'platform' },

      // ロック戦闘①（1180..1720）
      { x: 1180, y: 224, w: 540, h: 46, kind: 'ground' },
      { x: 1320, y: 168 + alt, w: 84, h: 12, kind: 'platform' },
      { x: 1480, y: 168 + alt, w: 84, h: 12, kind: 'platform' },

      // 中盤：上下2ルート（安全な地上床 1720..2920）
      { x: 1720, y: 224, w: 1200, h: 46, kind: 'ground' },
      { x: 1840, y: 154 + alt, w: 120, h: 12, kind: 'platform' },
      { x: 2000, y: 118, w: 130, h: 12, kind: 'platform' },
      { x: 2170, y: 118, w: 120, h: 12, kind: 'platform' },
      { x: 2330, y: 146 - alt, w: 140, h: 12, kind: 'platform' },
      { x: 2510, y: 114, w: 120, h: 12, kind: 'platform' }, // スイッチ高台

      // ロック戦闘②（2920..3480）
      { x: 2920, y: 224, w: 560, h: 46, kind: 'ground' },
      { x: 3060, y: 174 + alt, w: 92, h: 12, kind: 'platform' },
      { x: 3250, y: 174 + alt, w: 92, h: 12, kind: 'platform' },

      // 終盤：無敵爽快ダッシュ区間（3480..5200）
      { x: 3480, y: 224, w: 1720, h: 46, kind: 'ground' },
      { x: 3680, y: 176, w: 96, h: 12, kind: 'platform' },
      { x: 4040, y: 172 + alt, w: 100, h: 12, kind: 'platform' },
      { x: 4280, y: 180, w: 80, h: 12, kind: 'platform' },
      { x: 4380, y: 140, w: 96, h: 12, kind: 'platform' },
      { x: 4680, y: 174 - alt, w: 96, h: 12, kind: 'platform' },
    ];

    const coins = [
      ...coinLine(140, 196, 4),
      ...coinLine(226, 158 + alt, 3, 22),
      ...coinLine(336, 118 + alt, 3, 22),
      ...coinLine(766, 134 - alt, 4),
      ...coinLine(916, 94 - alt, 3, 22),
      // 上ルート報酬コイン
      ...coinLine(1860, 130 + alt, 4, 24),
      ...coinLine(2020, 94, 4, 24),
      ...coinLine(2186, 94, 4, 24),
      ...coinLine(2350, 122 - alt, 4, 24),
      // 終盤ダッシュコイン
      ...coinLine(3700, 144, 4),
      ...coinLine(4060, 132 + alt, 4),
      ...coinLine(4400, 116, 4),
      ...coinLine(4700, 140 - alt, 4),
    ];

    const items = [
      { kind: 'weaponA', x: 360, y: 124 + alt },
      { kind: 'heal', x: 946, y: 100 - alt },
      { kind: 'weaponB', x: 1898, y: 136 + alt },
      { kind: 'invincible', x: 2230, y: 100 },
      { kind: 'oneup', x: 2400, y: 128 - alt },
      { kind: 'heal', x: 2820, y: 204 },
      { kind: 'invincible', x: 3610, y: 200 },
      { kind: 'weaponB', x: 4090, y: 138 + alt },
      { kind: 'invincible', x: 4428, y: 122 },
      { kind: 'heal', x: 4728, y: 146 - alt },
    ];

    const springs = [
      { x: 690, y: 212, power: -485 },
      { x: 1775, y: 212, power: -495 },
      { x: 2450, y: 212, power: -495 },
      { x: 4325, y: 212, power: -475 },
    ];

    const switches = [
      { id: swId, x: 2560, y: 102, color: swCol, label: swLabel },
    ];

    const shutters = [
      { id: shId, linkId: swId, x: 2740, y: 112, w: 22, h: 112, color: swCol },
    ];

    const breakHp = id >= 7 ? 4 : 3;
    const breakables = [
      { x: 580, y: 174, w: 24, h: 50, hp: breakHp, drop: 'heal' },
      { x: 2040, y: 174, w: 24, h: 50, hp: breakHp, drop: 'oneup' },
      { x: 3780, y: 168, w: 26, h: 56, hp: breakHp, drop: 'coin' },
      { x: 4160, y: 168, w: 26, h: 56, hp: breakHp, drop: 'heal' },
      { x: 4580, y: 168, w: 26, h: 56, hp: breakHp, drop: 'oneup' },
    ];

    const arenas = [
      {
        id: `lock1_${id}`,
        triggerX: 1320,
        leftX: 1200,
        rightX: 1680,
        label: 'LOCK BATTLE 1',
        waves: cfg.waves1,
      },
      {
        id: `lock2_${id}`,
        triggerX: 3060,
        leftX: 2940,
        rightX: 3420,
        label: 'LOCK BATTLE 2',
        waves: cfg.waves2,
      },
    ];

    const enemies = cfg.enemies.slice();
    // 雑魚亀・雑魚サルはステージ4以降に出現
    if (id >= 4 && id <= 10) {
      enemies.push(['turtle', 2260, 224, 2060, 2480, 0.5]);
      enemies.push(['turtle', 4260, 224, 4080, 4480, 1.3]);
      enemies.push(['monkey', 2065, 224, 1900, 2240, 0.2]);
      if (id >= 5) {
        enemies.push(['monkey', 4428, 224, 4240, 4620, 1.1]);
      }
    }

    return {
      id,
      name: cfg.name,
      theme: cfg.theme,
      width: 5200,
      spawn: { x: 52, y: 192 },
      checkpoint: { x: 2180, y: 170 },
      goal: { x: 5060, y: 170, w: 28, h: 54 },
      solids,
      coins,
      items,
      enemies,
      props: cfg.props || [],
      arenas,
      springs,
      switches,
      shutters,
      breakables,
    };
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

    // 2. バス内から駅内（約3分・5200px）
    buildFullStage({
      id: 2,
      name: 'バス内から駅内',
      theme: 'bus_station',
      switchColor: '#38bdf8',
      switchLabel: 'B',
      props: [],
      enemies: [
        ['mouse',  310,  224, 180,  460,  0.2],
        ['pigeon', 500,  144, 360,  640,  0.9],
        ['mouse',  960,  224, 800,  1140, 0.5],
        ['mouse',  1940, 224, 1780, 2140, 0.4],
        ['pigeon', 2080, 96,  1950, 2260, 1.3],
        ['dog',    2380, 224, 2240, 2560, 0.9],
        ['mouse',  2580, 224, 2400, 2660, 1.7],
        ['mouse',  3820, 224, 3680, 3980, 0.2],
        ['dog',    3980, 224, 3820, 4140, 0.9],
        ['pigeon', 4160, 134, 4000, 4360, 1.4],
        ['mouse',  4340, 224, 4180, 4500, 0.6],
        ['dog',    4540, 224, 4380, 4700, 1.1],
        ['mouse',  4760, 224, 4580, 4920, 1.8],
      ],
      waves1: [
        [['mouse', 1260, 224, 1210, 1660, 0.2], ['mouse', 1580, 224, 1210, 1660, 0.8], ['pigeon', 1520, 130, 1220, 1660, 1.2]],
        [['dog',   1260, 224, 1210, 1660, 0.4], ['mouse', 1420, 224, 1210, 1660, 1.1], ['pigeon', 1590, 126, 1220, 1660, 1.6]],
      ],
      waves2: [
        [['mouse', 3010, 224, 2950, 3400, 0.2], ['dog',   3320, 224, 2950, 3400, 0.9], ['pigeon', 3180, 126, 2960, 3400, 1.5]],
        [['dog',   3030, 224, 2950, 3400, 0.5], ['mouse', 3310, 224, 2950, 3400, 1.2], ['crow',   3200, 74,  2960, 3400, 0.3]],
        [['tanuki',3280, 224, 2960, 3400, 0.0], ['dog',   3010, 224, 2950, 3400, 0.7], ['pigeon', 3340, 128, 2960, 3400, 1.4]],
      ],
    }),

    // 3. 電車の中（約3分・5200px）
    buildFullStage({
      id: 3,
      name: '電車の中',
      theme: 'train',
      switchColor: '#facc15',
      switchLabel: 'C',
      props: [],
      enemies: [
        ['mouse', 300,  224, 160,  460,  0.1],
        ['crow',  540,  76,  380,  720,  0.6],
        ['mouse', 940,  224, 780,  1130, 1.1],
        ['mouse', 1920, 224, 1760, 2120, 0.3],
        ['crow',  2120, 76,  1960, 2300, 1.4],
        ['dog',   2380, 224, 2220, 2560, 0.8],
        ['mouse', 2600, 224, 2420, 2680, 1.9],
        ['mouse', 3820, 224, 3660, 3980, 0.2],
        ['crow',  3980, 74,  3800, 4180, 0.9],
        ['mouse', 4180, 224, 4020, 4340, 1.5],
        ['dog',   4380, 224, 4220, 4540, 0.5],
        ['mouse', 4560, 224, 4400, 4740, 1.2],
        ['crow',  4760, 74,  4580, 4940, 2.0],
      ],
      waves1: [
        [['mouse', 1260, 224, 1210, 1660, 0.2], ['mouse', 1580, 224, 1210, 1660, 0.9], ['crow', 1480, 76, 1220, 1660, 1.3]],
        [['mouse', 1270, 224, 1210, 1660, 0.5], ['dog',   1570, 224, 1210, 1660, 1.1], ['crow', 1400, 76, 1220, 1660, 1.7]],
      ],
      waves2: [
        [['dog',   3010, 224, 2950, 3400, 0.2], ['mouse', 3320, 224, 2950, 3400, 0.9], ['crow', 3180, 74, 2960, 3400, 1.5]],
        [['mouse', 3030, 224, 2950, 3400, 0.5], ['tanuki',3310, 224, 2950, 3400, 1.2], ['crow', 3200, 74, 2960, 3400, 0.3]],
        [['boar',  3280, 224, 2960, 3400, 0.0], ['mouse', 3010, 224, 2950, 3400, 0.7], ['mouse',3340, 224, 2950, 3400, 1.4]],
      ],
    }),

    // 4. 草原（約3分・5200px）
    buildFullStage({
      id: 4,
      name: '草原',
      theme: 'meadow',
      switchColor: '#4ade80',
      switchLabel: 'D',
      props: [],
      enemies: [
        ['dog',    320,  224, 180,  480,  0.2],
        ['pigeon', 520,  136, 360,  680,  0.9],
        ['tanuki', 960,  224, 800,  1130, 1.3],
        ['dog',    1940, 224, 1780, 2140, 0.4],
        ['crow',   2120, 74,  1960, 2320, 1.2],
        ['tanuki', 2380, 224, 2220, 2560, 0.8],
        ['sika',   2580, 224, 2400, 2670, 1.7],
        ['dog',    3820, 224, 3660, 3980, 0.2],
        ['tanuki', 3990, 224, 3820, 4160, 0.9],
        ['pigeon', 4180, 136, 4000, 4380, 1.5],
        ['sika',   4380, 224, 4220, 4560, 0.6],
        ['dog',    4560, 224, 4400, 4740, 1.1],
        ['boar',   4780, 224, 4600, 4940, 0.3],
      ],
      waves1: [
        [['dog',    1260, 224, 1210, 1660, 0.2], ['tanuki', 1580, 224, 1210, 1660, 0.8], ['pigeon', 1500, 130, 1220, 1660, 1.2]],
        [['sika',   1270, 224, 1210, 1660, 0.4], ['dog',    1580, 224, 1210, 1660, 1.1], ['crow',   1420, 74,  1220, 1660, 1.6]],
      ],
      waves2: [
        [['tanuki', 3010, 224, 2950, 3400, 0.2], ['sika',   3320, 224, 2950, 3400, 0.9], ['pigeon', 3180, 126, 2960, 3400, 1.5]],
        [['dog',    3030, 224, 2950, 3400, 0.5], ['boar',   3310, 224, 2950, 3400, 1.2], ['crow',   3200, 74,  2960, 3400, 0.3]],
        [['wolf',   3280, 224, 2960, 3400, 0.0], ['tanuki', 3010, 224, 2950, 3400, 0.7], ['sika',   3340, 224, 2950, 3400, 1.4]],
      ],
    }),

    // 5. 田舎の街（約3分・5200px）
    buildFullStage({
      id: 5,
      name: '田舎の街',
      theme: 'countryside',
      switchColor: '#fb923c',
      switchLabel: 'E',
      props: [
        { kind: 'pole', x: 340,  y: 224 },
        { kind: 'pole', x: 1060, y: 224 },
        { kind: 'pole', x: 1860, y: 224 },
        { kind: 'pole', x: 2660, y: 224 },
        { kind: 'pole', x: 3640, y: 224 },
        { kind: 'pole', x: 4520, y: 224 },
      ],
      enemies: [
        ['dog',    320,  224, 180,  480,  0.3],
        ['pigeon', 520,  134, 340,  680,  1.0],
        ['tanuki', 960,  224, 800,  1130, 0.7],
        ['itachi', 1940, 224, 1780, 2140, 0.4],
        ['crow',   2120, 74,  1960, 2320, 1.3],
        ['tanuki', 2380, 224, 2220, 2560, 0.9],
        ['dog',    2580, 224, 2400, 2670, 1.8],
        ['itachi', 3820, 224, 3660, 3980, 0.2],
        ['dog',    3990, 224, 3820, 4160, 0.9],
        ['crow',   4180, 72,  4000, 4380, 1.4],
        ['tanuki', 4380, 224, 4220, 4560, 0.6],
        ['boar',   4560, 224, 4400, 4740, 1.1],
        ['wolf',   4780, 224, 4600, 4940, 0.3],
      ],
      waves1: [
        [['dog',    1260, 224, 1210, 1660, 0.2], ['itachi', 1580, 224, 1210, 1660, 0.8], ['crow', 1500, 74, 1220, 1660, 1.2]],
        [['tanuki', 1270, 224, 1210, 1660, 0.4], ['dog',    1580, 224, 1210, 1660, 1.1], ['crow', 1400, 74, 1220, 1660, 1.6]],
      ],
      waves2: [
        [['itachi', 3010, 224, 2950, 3400, 0.2], ['tanuki', 3320, 224, 2950, 3400, 0.9], ['crow', 3180, 74, 2960, 3400, 1.5]],
        [['wolf',   3030, 224, 2950, 3400, 0.5], ['dog',    3310, 224, 2950, 3400, 1.2], ['bat',  3200, 74, 2960, 3400, 0.3]],
        [['boar',   3280, 224, 2960, 3400, 0.0], ['itachi', 3010, 224, 2950, 3400, 0.7], ['dog',  3340, 224, 2950, 3400, 1.4]],
      ],
    }),

    // 6. 深い森（約3分・5200px）
    buildFullStage({
      id: 6,
      name: '深い森',
      theme: 'forest',
      switchColor: '#34d399',
      switchLabel: 'F',
      props: [],
      enemies: [
        ['tanuki', 320,  224, 180,  480,  0.3],
        ['crow',   520,  72,  360,  680,  1.1],
        ['wolf',   960,  224, 800,  1130, 0.6],
        ['sika',   1940, 224, 1780, 2140, 0.4],
        ['crow',   2120, 72,  1960, 2320, 1.3],
        ['itachi', 2380, 224, 2220, 2560, 0.8],
        ['boar',   2580, 224, 2400, 2670, 1.7],
        ['wolf',   3820, 224, 3660, 3980, 0.2],
        ['tanuki', 3990, 224, 3820, 4160, 0.9],
        ['bat',    4180, 72,  4000, 4380, 1.5],
        ['sika',   4380, 224, 4220, 4560, 0.6],
        ['boar',   4560, 224, 4400, 4740, 1.1],
        ['bear',   4780, 224, 4600, 4940, 0.3],
      ],
      waves1: [
        [['tanuki', 1260, 224, 1210, 1660, 0.2], ['wolf',   1580, 224, 1210, 1660, 0.8], ['crow', 1500, 72, 1220, 1660, 1.2]],
        [['sika',   1270, 224, 1210, 1660, 0.4], ['itachi', 1580, 224, 1210, 1660, 1.1], ['bat',  1400, 72, 1220, 1660, 1.6]],
      ],
      waves2: [
        [['wolf',   3010, 224, 2950, 3400, 0.2], ['sika',   3320, 224, 2950, 3400, 0.9], ['crow', 3180, 72, 2960, 3400, 1.5]],
        [['boar',   3030, 224, 2950, 3400, 0.5], ['itachi', 3310, 224, 2950, 3400, 1.2], ['bat',  3200, 72, 2960, 3400, 0.3]],
        [['bear',   3280, 224, 2960, 3400, 0.0], ['wolf',   3010, 224, 2950, 3400, 0.7], ['tanuki',3340,224, 2950, 3400, 1.4]],
      ],
    }),

    // 7. 川辺（約3分・5200px）
    buildFullStage({
      id: 7,
      name: '川辺',
      theme: 'river',
      switchColor: '#06b6d4',
      switchLabel: 'G',
      props: [],
      enemies: [
        ['tanuki', 320,  224, 180,  480,  0.4],
        ['crow',   520,  72,  360,  680,  1.1],
        ['itachi', 960,  224, 800,  1130, 0.7],
        ['sika',   1940, 224, 1780, 2140, 0.4],
        ['bat',    2120, 76,  1960, 2320, 1.3],
        ['wolf',   2380, 224, 2220, 2560, 0.9],
        ['snake',  2580, 224, 2400, 2670, 1.8],
        ['itachi', 3820, 224, 3660, 3980, 0.2],
        ['wolf',   3990, 224, 3820, 4160, 0.9],
        ['bat',    4180, 74,  4000, 4380, 1.5],
        ['snake',  4380, 224, 4220, 4560, 0.6],
        ['boar',   4560, 224, 4400, 4740, 1.1],
        ['bear',   4780, 224, 4600, 4940, 0.3],
      ],
      waves1: [
        [['tanuki', 1260, 224, 1210, 1660, 0.2], ['itachi', 1580, 224, 1210, 1660, 0.8], ['bat',  1500, 74, 1220, 1660, 1.2]],
        [['sika',   1270, 224, 1210, 1660, 0.4], ['wolf',   1580, 224, 1210, 1660, 1.1], ['crow', 1400, 72, 1220, 1660, 1.6]],
      ],
      waves2: [
        [['wolf',   3010, 224, 2950, 3400, 0.2], ['snake',  3320, 224, 2950, 3400, 0.9], ['bat',  3180, 74, 2960, 3400, 1.5]],
        [['boar',   3030, 224, 2950, 3400, 0.5], ['sika',   3310, 224, 2950, 3400, 1.2], ['crow', 3200, 72, 2960, 3400, 0.3]],
        [['bear',   3280, 224, 2960, 3400, 0.0], ['snake',  3010, 224, 2950, 3400, 0.7], ['wolf', 3340, 224, 2950, 3400, 1.4]],
      ],
    }),

    // 8. 田舎の山奥（約3分・5200px）
    buildFullStage({
      id: 8,
      name: '田舎の山奥',
      theme: 'mountain',
      switchColor: '#a855f7',
      switchLabel: 'H',
      props: [],
      enemies: [
        ['itachi', 320,  224, 180,  480,  0.3],
        ['bat',    520,  72,  360,  680,  1.2],
        ['sika',   960,  224, 800,  1130, 0.8],
        ['snake',  1940, 224, 1780, 2140, 0.4],
        ['bat',    2120, 72,  1960, 2320, 1.4],
        ['boar',   2380, 224, 2220, 2560, 0.9],
        ['bear',   2580, 224, 2400, 2670, 1.7],
        ['snake',  3820, 224, 3660, 3980, 0.2],
        ['wolf',   3990, 224, 3820, 4160, 0.9],
        ['bat',    4180, 72,  4000, 4380, 1.5],
        ['boar',   4380, 224, 4220, 4560, 0.6],
        ['bear',   4560, 224, 4400, 4740, 1.1],
        ['wolf',   4780, 224, 4600, 4940, 0.3],
      ],
      waves1: [
        [['itachi', 1260, 224, 1210, 1660, 0.2], ['sika',   1580, 224, 1210, 1660, 0.8], ['bat',  1500, 72, 1220, 1660, 1.2]],
        [['snake',  1270, 224, 1210, 1660, 0.4], ['boar',   1580, 224, 1210, 1660, 1.1], ['bat',  1400, 72, 1220, 1660, 1.6]],
      ],
      waves2: [
        [['wolf',   3010, 224, 2950, 3400, 0.2], ['boar',   3320, 224, 2950, 3400, 0.9], ['bat',  3180, 72, 2960, 3400, 1.5]],
        [['snake',  3030, 224, 2950, 3400, 0.5], ['bear',   3310, 224, 2950, 3400, 1.2], ['bat',  3200, 72, 2960, 3400, 0.3]],
        [['bear',   3280, 224, 2960, 3400, 0.0], ['boar',   3010, 224, 2950, 3400, 0.7], ['snake',3340, 224, 2950, 3400, 1.4]],
      ],
    }),

    // 9. 夜の山頂（約3分・5200px・終盤ボス級熊）
    buildFullStage({
      id: 9,
      name: '夜の山頂',
      theme: 'summit',
      switchColor: '#ec4899',
      switchLabel: 'I',
      props: [],
      enemies: [
        ['itachi',   320,  224, 180,  480,  0.3],
        ['bat',      520,  72,  360,  680,  1.2],
        ['sika',     960,  224, 800,  1130, 0.8],
        ['snake',    1940, 224, 1780, 2140, 0.4],
        ['bat',      2120, 72,  1960, 2320, 1.4],
        ['boar',     2380, 224, 2220, 2560, 0.9],
        ['wolf',     2580, 224, 2400, 2670, 1.7],
        ['wolf',     3820, 224, 3660, 3980, 0.2],
        ['snake',    3990, 224, 3820, 4160, 0.9],
        ['bat',      4180, 72,  4000, 4380, 1.5],
        ['boar',     4380, 224, 4220, 4560, 0.6],
        ['bear',     4560, 224, 4400, 4740, 1.1],
        ['bossBear', 4840, 224, 4540, 5020, 0.0],
      ],
      waves1: [
        [['sika',   1260, 224, 1210, 1660, 0.2], ['snake',  1580, 224, 1210, 1660, 0.8], ['bat',  1500, 72, 1220, 1660, 1.2]],
        [['wolf',   1270, 224, 1210, 1660, 0.4], ['boar',   1580, 224, 1210, 1660, 1.1], ['bat',  1400, 72, 1220, 1660, 1.6]],
      ],
      waves2: [
        [['boar',   3010, 224, 2950, 3400, 0.2], ['wolf',   3320, 224, 2950, 3400, 0.9], ['bat',  3180, 72, 2960, 3400, 1.5]],
        [['bear',   3030, 224, 2950, 3400, 0.5], ['snake',  3310, 224, 2950, 3400, 1.2], ['bat',  3200, 72, 2960, 3400, 0.3]],
        [['bear',   3280, 224, 2960, 3400, 0.0], ['bear',   3010, 224, 2950, 3400, 0.7], ['boar', 3340, 224, 2950, 3400, 1.4]],
      ],
    }),

    // 10. 最終決戦：星降る頂（約3分・5200px・最強ラッシュ＋ボス級熊）
    buildFullStage({
      id: 10,
      name: '星降る頂',
      theme: 'summit',
      switchColor: '#f43f5e',
      switchLabel: '★',
      props: [],
      enemies: [
        ['itachi',   320,  224, 180,  480,  0.2],
        ['bat',      520,  72,  360,  680,  1.1],
        ['wolf',     960,  224, 800,  1130, 0.7],
        ['sika',     1940, 224, 1780, 2140, 0.4],
        ['bat',      2120, 72,  1960, 2320, 1.4],
        ['snake',    2380, 224, 2220, 2560, 0.9],
        ['bear',     2580, 224, 2400, 2670, 1.7],
        ['boar',     3820, 224, 3660, 3980, 0.2],
        ['wolf',     3990, 224, 3820, 4160, 0.9],
        ['bat',      4180, 72,  4000, 4380, 1.5],
        ['snake',    4380, 224, 4220, 4560, 0.6],
        ['bear',     4560, 224, 4400, 4740, 1.1],
        ['bossBear', 4850, 224, 4540, 5020, 0.0],
      ],
      waves1: [
        [['wolf',   1260, 224, 1210, 1660, 0.2], ['boar',   1580, 224, 1210, 1660, 0.8], ['bat',  1500, 72, 1220, 1660, 1.2]],
        [['snake',  1270, 224, 1210, 1660, 0.4], ['bear',   1580, 224, 1210, 1660, 1.1], ['bat',  1400, 72, 1220, 1660, 1.6]],
      ],
      waves2: [
        [['boar',   3010, 224, 2950, 3400, 0.2], ['bear',   3320, 224, 2950, 3400, 0.9], ['bat',  3180, 72, 2960, 3400, 1.5]],
        [['wolf',   3030, 224, 2950, 3400, 0.5], ['bear',   3310, 224, 2950, 3400, 1.2], ['snake',3200, 224, 2960, 3400, 0.3]],
        [['bear',   3280, 224, 2960, 3400, 0.0], ['bear',   3010, 224, 2950, 3400, 0.7], ['boar', 3340, 224, 2950, 3400, 1.4]],
      ],
    }),
    // ラストステージ（Stage 11）：ひみつの研究所（2大博士ボス同時出現・HP30）
    {
      id: 11,
      name: 'ひみつの研究所',
      theme: 'lab',
      isLastStage: true,
      width: 640,
      spawn: { x: 64, y: 170 },
      checkpoint: null,
      goal: { x: 584, y: 170, w: 28, h: 54 },
      solids: [
        { x: 0, y: 224, w: 640, h: 46, kind: 'ground' },
        { x: 96, y: 162, w: 96, h: 12, kind: 'platform' },
        { x: 272, y: 138, w: 96, h: 12, kind: 'platform' },
        { x: 448, y: 162, w: 96, h: 12, kind: 'platform' },
      ],
      coins: [],
      items: [],
      props: [],
      springs: [],
      switches: [],
      shutters: [],
      breakables: [],
      arenas: [],
      enemies: [
        ['lastBoss1', 380, 224, 24, 616, 0.0],
        ['lastBoss2', 510, 224, 24, 616, 0.7],
      ],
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
    miniBossImages: {},
    miniBossReady: {},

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
        if (key === 'miniBosses') {
          for (const [mkey, mcfg] of Object.entries(cfg)) {
            this._loadSingle(mcfg, (img, ok) => {
              this.miniBossImages[mkey] = img;
              this.miniBossReady[mkey] = ok;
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

    hasMiniBoss(stageId) {
      const key = String(stageId);
      return Boolean(this.miniBossReady[key] && this.miniBossImages[key]);
    },
  };

  const TURTLE_SPRITES = [
    { x: 51,   w: 269 }, // 0: 歩行1
    { x: 398,  w: 270 }, // 1: 歩行2
    { x: 747,  w: 239 }, // 2: 歩行3
    { x: 1054, w: 255 }, // 3: 引っ込み
    { x: 1358, w: 255 }, // 4: 甲羅ガード1
    { x: 1663, w: 255 }, // 5: 甲羅ガード2
    { x: 1968, w: 328 }, // 6: やられ1
    { x: 2323, w: 316 }, // 7: やられ2
  ];

  const MONKEY_SPRITES = {
    walk: [
      { x: 59,   y: 0, w: 336, h: 470 },
      { x: 430,  y: 0, w: 340, h: 470 },
      { x: 819,  y: 0, w: 344, h: 470 },
      { x: 1181, y: 0, w: 376, h: 470 },
    ],
    hang: [
      { x: 1592, y: 0, w: 273, h: 470 },
      { x: 1918, y: 0, w: 346, h: 470 },
      { x: 2343, y: 0, w: 291, h: 470 },
    ],
    throw: [
      { x: 46,  y: 470, w: 366, h: 471 },
      { x: 470, y: 470, w: 427, h: 471 },
      { x: 925, y: 470, w: 448, h: 471 },
    ],
    defeat: [
      { x: 1430, y: 470, w: 359, h: 471 },
      { x: 1837, y: 470, w: 341, h: 471 },
      { x: 2218, y: 470, w: 426, h: 471 },
    ],
  };

  // ラストステージ2大ボス（enemy_boss_1.png / enemy_boss_2.png）フレーム切り出し座標
  const LAST_BOSS_SPRITES = {
    lastBoss1: {
      walk: [
        { x: 92,   y: 78,  w: 225, h: 341 },
        { x: 476,  y: 79,  w: 204, h: 340 },
        { x: 851,  y: 80,  w: 223, h: 339 },
        { x: 1231, y: 80,  w: 235, h: 335 },
      ],
      attack1: [
        { x: 36,   y: 509, w: 306, h: 342 },
        { x: 447,  y: 509, w: 308, h: 342 },
        { x: 834,  y: 509, w: 346, h: 342 },
        { x: 1205, y: 509, w: 560, h: 342 },
      ],
      attack2: [
        { x: 54,   y: 949, w: 327, h: 332 },
        { x: 433,  y: 957, w: 326, h: 324 },
        { x: 812,  y: 963, w: 308, h: 318 },
        { x: 1203, y: 957, w: 303, h: 324 },
      ],
      damage: [
        { x: 51,   y: 1369, w: 283, h: 345 },
        { x: 474,  y: 1403, w: 226, h: 311 },
      ],
    },
    lastBoss2: {
      walk: [
        { x: 459,  y: 71,  w: 232, h: 341 },
        { x: 844,  y: 73,  w: 228, h: 339 },
        { x: 1242, y: 71,  w: 227, h: 340 },
        { x: 1621, y: 72,  w: 234, h: 338 },
      ],
      attack1: [
        { x: 400,  y: 506, w: 282, h: 337 },
        { x: 812,  y: 512, w: 286, h: 331 },
        { x: 1188, y: 515, w: 353, h: 328 },
        { x: 1594, y: 510, w: 299, h: 333 },
      ],
      attack2: [
        { x: 418,  y: 936, w: 288, h: 340 },
        { x: 801,  y: 970, w: 321, h: 309 },
        { x: 1172, y: 975, w: 379, h: 305 },
        { x: 1576, y: 931, w: 307, h: 345 },
      ],
      damage: [
        { x: 443,  y: 1373, w: 275, h: 334 },
        { x: 835,  y: 1380, w: 226, h: 327 },
      ],
    },
  };

  /* =====================================================================
     ITEM_SPRITES: assets/item/*.png の切り出し座標定義
     ===================================================================== */
  const ITEM_SPRITES = {
    change: {
      girl: { x: 4, y: 0, w: 96, h: 110 },
      boy:  { x: 143, y: 0, w: 103, h: 110 },
    },
    sw: {
      off: { x: 0, y: 0, w: 225, h: 105 },
      on:  { x: 268, y: 0, w: 225, h: 105 },
    },
    weapon: {
      slingshot: { x: 182, y: 22, w: 309, h: 352 },
      harisen:   { x: 672, y: 22, w: 336, h: 352 },
      stick:     { x: 1176, y: 22, w: 336, h: 352 },
      ribbon:    { x: 1686, y: 22, w: 323, h: 352 },
      colorbat:  { x: 2184, y: 22, w: 336, h: 352 },
    },
    weaponSheetW: 2688,
    weaponSheetH: 374,
    bar: {
      left:  { x: 9, w: 421 },
      mid:   { x: 658, w: 803 },
      right: { x: 1643, w: 471 },
      rows: [
        { y: 0,    h: 186 }, // 0: 草・木
        { y: 238,  h: 169 }, // 1: 石造・遺跡
        { y: 462,  h: 166 }, // 2: 鉄橋・足場
        { y: 660,  h: 203 }, // 3: 苔むした丸太
        { y: 912,  h: 172 }, // 4: レンガ
        { y: 1135, h: 180 }, // 5: サイバー・未来金属
      ],
    },
    block1: {
      cols: [
        { x: 151,  w: 354 },
        { x: 637,  w: 354 },
        { x: 1121, w: 354 },
        { x: 1564, w: 437 },
        { x: 2084, w: 454 },
      ],
      rows: [
        { y: 218, h: 446 }, // 0: ダンボール
        { y: 834, h: 473 }, // 1: 木箱
      ],
    },
    block2: {
      cols: [
        { x: 25,  w: 85 },
        { x: 123, w: 88 },
        { x: 223, w: 85 },
        { x: 318, w: 93 },
        { x: 421, w: 92 },
      ],
      rows: [
        { y: 2,   h: 73 }, // 0: 岩
        { y: 120, h: 87 }, // 1: 切り株
      ],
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
    bgmAudio: null,
    bgmSrc: '',
    bgmVolume: BGM_VOLUME,
    bgmCurrentVol: BGM_VOLUME,
    bgmVolumePct: 50,
    seVolumePct: 50,
    seVolumeScale: 1.0,
    bgmWanted: false,
    seBuffers: {},
    seFallbacks: {},
    seLoading: false,
    seMasterGain: null,
    seCompressor: null,
    bgmTitleSrc: 'assets/sound/bgm/bgm_title_.mp3',
    bgmMinigameSrc: 'assets/sound/bgm/bgm_quiz_.mp3',
    bgmBattleSrc: 'assets/sound/bgm/bgm_battle_.mp3',
    bgmChangeSrc: 'assets/sound/bgm/bgm_change_.mp3',
    bgmBuffers: {},
    bgmBufferLoading: {},
    bgmActiveNodes: null,
    bgmCurrentTrack: '',
    bgmNormalSrc: '',
    bgmMinigameActive: false,
    bgmBattleActive: false,
    bgmChangeActive: false,
    bgmStageMap: {
      1: 'assets/sound/bgm/bgm_stage_1.mp3',
      2: 'assets/sound/bgm/bgm_stage_1.mp3',
      3: 'assets/sound/bgm/bgm_stage_1.mp3',
      4: 'assets/sound/bgm/bgm_stage_1.mp3',
      5: 'assets/sound/bgm/bgm_stage_1.mp3',
      6: 'assets/sound/bgm/bgm_stage_1.mp3',
      7: 'assets/sound/bgm/bgm_stage_1.mp3',
      8: 'assets/sound/bgm/bgm_stage_1.mp3',
      9: 'assets/sound/bgm/bgm_stage_1.mp3',
      10: 'assets/sound/bgm/bgm_stage_1.mp3',
      11: 'assets/sound/bgm/bgm_battle_.mp3',
    },

    preloadBGM(src) {
      if (!src || !this.ctx || typeof fetch !== 'function') return;
      if (this.bgmBuffers[src] || this.bgmBufferLoading[src]) return;
      this.bgmBufferLoading[src] = true;
      fetch(src)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((arr) => {
          if (!arr || !this.ctx) return null;
          return new Promise((resolve, reject) => {
            const p = this.ctx.decodeAudioData(arr, resolve, reject);
            if (p && typeof p.then === 'function') p.then(resolve, reject);
          });
        })
        .then((decoded) => {
          if (decoded) {
            this.bgmBuffers[src] = decoded;
          }
        })
        .catch(() => {})
        .finally(() => {
          this.bgmBufferLoading[src] = false;
        });
    },

    preloadAllSpecialBGM() {
      this.preloadBGM(this.bgmMinigameSrc);
      this.preloadBGM(this.bgmBattleSrc);
      this.preloadBGM(this.bgmChangeSrc);
      this.preloadBGM(this.bgmTitleSrc);
    },

    getDesiredBGMSrc() {
      if (!this.bgmWanted) return '';
      if (this.bgmChangeActive) return this.bgmChangeSrc;
      if (this.bgmMinigameActive) return this.bgmMinigameSrc;
      if (this.bgmBattleActive) return this.bgmBattleSrc;
      return this.bgmNormalSrc || '';
    },

    _stopWebAudioBGM(fadeSec = 0.35) {
      const active = this.bgmActiveNodes;
      if (!active) return;
      this.bgmActiveNodes = null;
      const { source, gain } = active;
      try {
        if (this.ctx && gain) {
          const now = this.ctx.currentTime;
          const dur = Math.max(0.03, fadeSec);
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
          gain.gain.linearRampToValueAtTime(0.0001, now + dur);
          if (source) {
            try { source.stop(now + dur + 0.02); } catch (_) {}
          }
        } else if (source) {
          try { source.stop(); } catch (_) {}
        }
      } catch (_) {}
    },

    _stopHTMLBGM() {
      if (this.bgmAudio && !this.bgmAudio.paused) {
        try { this.bgmAudio.pause(); } catch (_) {}
      }
    },

    _applyBGMSelection(fadeSec = 0.35) {
      const targetSrc = this.enabled ? this.getDesiredBGMSrc() : '';
      if (targetSrc === this.bgmCurrentTrack) {
        if (!targetSrc) {
          this._stopWebAudioBGM(0.15);
          this._stopHTMLBGM();
        } else if (this.bgmActiveNodes && this.ctx && this.bgmActiveNodes.gain) {
          const now = this.ctx.currentTime;
          const vol = Math.max(0.0001, this.bgmCurrentVol);
          try {
            this.bgmActiveNodes.gain.gain.cancelScheduledValues(now);
            this.bgmActiveNodes.gain.gain.setTargetAtTime(vol, now, 0.08);
          } catch (_) {}
        } else if (this.bgmAudio && this.bgmSrc === targetSrc && this.bgmAudio.paused) {
          this.bgmAudio.volume = Math.max(0, Math.min(1, this.bgmCurrentVol));
          this.bgmAudio.play().catch(() => {});
        }
        return;
      }

      // 切り替え: 旧BGMをフェードアウト／停止してから新BGMのみを再生
      this._stopWebAudioBGM(fadeSec);
      this._stopHTMLBGM();
      this.bgmCurrentTrack = targetSrc;
      this.bgmCurrentVol = this.bgmVolume;

      if (!targetSrc) return;

      // 1) Web Audio API（シームレスループ再生を優先）
      if (this.ctx && this.bgmBuffers[targetSrc]) {
        try {
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
          const source = this.ctx.createBufferSource();
          const gain = this.ctx.createGain();
          source.buffer = this.bgmBuffers[targetSrc];
          source.loop = true;
          const now = this.ctx.currentTime;
          const targetVol = Math.max(0.0001, this.bgmVolume);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(targetVol, now + Math.min(0.22, Math.max(0.05, fadeSec)));
          source.connect(gain);
          gain.connect(this.ctx.destination);
          source.start(0);
          this.bgmActiveNodes = { src: targetSrc, source, gain };
          return;
        } catch (_) {}
      }

      // 2) HTMLAudioElement フォールバック（デコード完了前は即座にこちらで再生）
      this.preloadBGM(targetSrc);
      if (!this.bgmAudio) {
        this.bgmAudio = new Audio(targetSrc);
        this.bgmAudio.loop = true;
        this.bgmSrc = targetSrc;
      } else if (this.bgmSrc !== targetSrc) {
        try { this.bgmAudio.pause(); } catch (_) {}
        this.bgmAudio.src = targetSrc;
        this.bgmAudio.currentTime = 0;
        this.bgmSrc = targetSrc;
      } else {
        try { this.bgmAudio.currentTime = 0; } catch (_) {}
      }
      this.bgmAudio.volume = Math.max(0, Math.min(1, this.bgmVolume));
      if (this.bgmAudio.paused) {
        this.bgmAudio.play().catch(() => {});
      }
    },

    setBGMPriorityState({ minigame, battle, change } = {}) {
      let changed = false;
      if (typeof minigame === 'boolean' && minigame !== this.bgmMinigameActive) {
        this.bgmMinigameActive = minigame;
        changed = true;
      }
      if (typeof battle === 'boolean' && battle !== this.bgmBattleActive) {
        this.bgmBattleActive = battle;
        changed = true;
      }
      if (typeof change === 'boolean' && change !== this.bgmChangeActive) {
        this.bgmChangeActive = change;
        changed = true;
      }
      if (changed) {
        this._applyBGMSelection(0.35);
      }
    },

    playBGM(src) {
      this.bgmWanted = true;
      this.bgmNormalSrc = src;
      this._applyBGMSelection(0.35);
    },

    playTitleBGM() {
      this.bgmMinigameActive = false;
      this.bgmBattleActive = false;
      this.bgmChangeActive = false;
      this.playBGM(this.bgmTitleSrc);
    },

    playStageBGM(stageId) {
      const src = this.bgmStageMap[stageId] || 'assets/sound/bgm/bgm_stage_1.mp3';
      this.playBGM(src);
    },

    stopBGM(fadeSec = 0.25) {
      this.bgmWanted = false;
      this.bgmMinigameActive = false;
      this.bgmBattleActive = false;
      this.bgmChangeActive = false;
      this.bgmNormalSrc = '';
      this.bgmCurrentTrack = '';
      this._stopWebAudioBGM(fadeSec);
      if (this.bgmAudio) {
        try { this.bgmAudio.pause(); } catch (_) {}
        try { this.bgmAudio.currentTime = 0; } catch (_) {}
      }
    },

    pauseBGM() {
      this._stopWebAudioBGM(0.2);
      this._stopHTMLBGM();
      this.bgmCurrentTrack = '';
    },

    syncBGMForState(isStarActive = false, dt = 0) {
      if (!this.enabled || !this.bgmWanted) {
        if (this.bgmActiveNodes || (this.bgmAudio && !this.bgmAudio.paused)) {
          this.pauseBGM();
        }
        return;
      }
      // 優先度に従った曲が鳴っていなければ反映
      const desired = this.getDesiredBGMSrc();
      if (desired !== this.bgmCurrentTrack) {
        this._applyBGMSelection(0.35);
        return;
      }
      // 変身中BGMが再生中なら音量は下げない（それ以外の無敵時のみ減衰）
      const shouldDuck = isStarActive && !this.bgmChangeActive;
      const targetVol = shouldDuck ? this.bgmVolume * 0.25 : this.bgmVolume;
      if (dt > 0) {
        const cur = typeof this.bgmCurrentVol === 'number' ? this.bgmCurrentVol : this.bgmVolume;
        const speed = shouldDuck ? 1.5 : 0.4;
        this.bgmCurrentVol = cur < targetVol
          ? Math.min(targetVol, cur + speed * dt)
          : Math.max(targetVol, cur - speed * dt);
      } else {
        this.bgmCurrentVol = targetVol;
      }
      if (this.bgmActiveNodes && this.ctx && this.bgmActiveNodes.gain) {
        try {
          this.bgmActiveNodes.gain.gain.setTargetAtTime(Math.max(0.0001, this.bgmCurrentVol), this.ctx.currentTime, 0.05);
        } catch (_) {}
      } else if (this.bgmAudio) {
        this.bgmAudio.volume = Math.max(0, Math.min(1, this.bgmCurrentVol));
        if (this.bgmAudio.paused) {
          this.bgmAudio.play().catch(() => {});
        }
      }
    },

    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.preloadSE();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          this.ctx = new AC();
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
          // 連打・同時再生時の音割れ防止用マスタノード
          try {
            this.seMasterGain = this.ctx.createGain();
            this.seMasterGain.gain.value = 1.0;
            if (typeof this.ctx.createDynamicsCompressor === 'function') {
              this.seCompressor = this.ctx.createDynamicsCompressor();
              this.seCompressor.threshold.value = -10;
              this.seCompressor.knee.value = 12;
              this.seCompressor.ratio.value = 6;
              this.seCompressor.attack.value = 0.003;
              this.seCompressor.release.value = 0.12;
              this.seMasterGain.connect(this.seCompressor);
              this.seCompressor.connect(this.ctx.destination);
            } else {
              this.seMasterGain.connect(this.ctx.destination);
            }
          } catch (_) {
            this.seMasterGain = null;
            this.seCompressor = null;
          }
          // iOS Safari 向けサイレントバッファ再生でアンロック
          const buf = this.ctx.createBuffer(1, 1, 22050);
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          src.connect(this.ctx.destination);
          src.start(0);
          this.unlocked = true;
        } catch (_) {}
      } else {
        this.unlocked = true;
      }
      this.preloadSE();
      this.preloadAllSpecialBGM();
      if (this.enabled && this.bgmWanted) this.syncBGMForState(false);
    },

    preloadSE() {
      if (this.seLoading) return;
      const keys = Object.keys(SE_FILES);
      const missing = keys.filter((k) => !this.seBuffers[k]);
      if (missing.length === 0) return;

      this.seLoading = true;
      const tasks = missing.map(async (key) => {
        const url = SE_FILES[key];
        // Web Audio API (decodeAudioData) を優先ロード
        if (this.ctx && typeof fetch === 'function') {
          try {
            const res = await fetch(url);
            if (res.ok) {
              const arr = await res.arrayBuffer();
              const decoded = await new Promise((resolve, reject) => {
                const p = this.ctx.decodeAudioData(arr, resolve, reject);
                if (p && typeof p.then === 'function') {
                  p.then(resolve, reject);
                }
              });
              if (decoded) {
                this.seBuffers[key] = decoded;
                return;
              }
            }
          } catch (_) {
            // 読み込み・デコード失敗時はフォールバックへ
          }
        }
        // フォールバック用 HTMLAudioElement を事前準備
        if (!this.seFallbacks[key]) {
          try {
            const audio = new Audio(url);
            audio.preload = 'auto';
            audio.volume = Math.max(0, Math.min(1, SE_VOLUMES[key] ?? 0.6));
            audio.addEventListener('error', () => {}, { once: true });
            this.seFallbacks[key] = audio;
          } catch (_) {}
        }
      });

      Promise.all(tasks)
        .catch(() => {})
        .finally(() => {
          this.seLoading = false;
        });
    },

    loadSavedVolumes() {
      try {
        const b = localStorage.getItem('amane_iori_bgm_vol_v3');
        const s = localStorage.getItem('amane_iori_se_vol_v2');
        if (b !== null) {
          const bv = Math.max(0, Math.min(100, Math.round(Number(b))));
          if (!Number.isNaN(bv)) this.setBGMVolumePercent(bv, false);
        }
        if (s !== null) {
          const sv = Math.max(0, Math.min(100, Math.round(Number(s))));
          if (!Number.isNaN(sv)) this.setSEVolumePercent(sv, false);
        }
      } catch (_) {}
    },

    setBGMVolumePercent(pct, save = true) {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      this.bgmVolumePct = clamped;
      // 50 = 現在の標準音量(1.0倍)、0 = 無音、100 = 2.0倍（上限1.0）
      this.bgmVolume = Math.max(0, Math.min(1, BGM_VOLUME * (clamped / 50)));
      this.bgmCurrentVol = this.bgmVolume;
      if (this.bgmActiveNodes && this.ctx && this.bgmActiveNodes.gain) {
        try {
          this.bgmActiveNodes.gain.gain.setTargetAtTime(Math.max(0.0001, this.bgmCurrentVol), this.ctx.currentTime, 0.05);
        } catch (_) {}
      }
      if (this.bgmAudio) {
        this.bgmAudio.volume = Math.max(0, Math.min(1, this.bgmCurrentVol));
      }
      if (save) {
        try { localStorage.setItem('amane_iori_bgm_vol_v3', String(clamped)); } catch (_) {}
      }
    },

    setSEVolumePercent(pct, save = true) {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      this.seVolumePct = clamped;
      // 50 = 現在の標準音量(1.0倍)、0 = 無音、100 = 2.0倍
      this.seVolumeScale = clamped / 50;
      if (save) {
        try { localStorage.setItem('amane_iori_se_vol_v2', String(clamped)); } catch (_) {}
      }
    },

    playSE(key) {
      if (!this.enabled || !SE_FILES[key]) return false;
      const scale = typeof this.seVolumeScale === 'number' ? this.seVolumeScale : 1.0;
      if (scale <= 0) return true;
      const vol = Math.max(0, (SE_VOLUMES[key] ?? 0.6) * scale);

      // 1) Web Audio API 再生（低遅延・同時発音・連打対応）
      const buf = this.seBuffers[key];
      if (buf && this.ctx) {
        try {
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
          const src = this.ctx.createBufferSource();
          const gain = this.ctx.createGain();
          src.buffer = buf;
          gain.gain.value = vol;
          src.connect(gain);
          gain.connect(this.seMasterGain || this.ctx.destination);
          src.start(0);
          return true;
        } catch (_) {
          // 失敗時は HTMLAudioElement フォールバックを試す
        }
      }

      // 2) HTMLAudioElement フォールバック（cloneNode / currentTime=0 リセット）
      try {
        let base = this.seFallbacks[key];
        if (!base) {
          base = new Audio(SE_FILES[key]);
          base.preload = 'auto';
          base.volume = Math.min(1, vol);
          this.seFallbacks[key] = base;
        }
        let el = base;
        if (!base.paused && !base.ended) {
          el = base.cloneNode(true);
        } else {
          try { base.currentTime = 0; } catch (_) {}
        }
        el.volume = Math.min(1, vol);
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        return true;
      } catch (_) {
        return false;
      }
    },

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.unlock();
        this.play('coin');
        this.syncBGMForState(false);
      } else {
        this.stopSpeech();
        this.pauseBGM();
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
      const seScale = typeof this.seVolumeScale === 'number' ? this.seVolumeScale : 1.0;
      if (seScale <= 0) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      const effVol = Math.min(0.45, volume * 2.6) * seScale;
      gain.gain.linearRampToValueAtTime(effVol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.015);
    },

    updateInvincibleBGM(dt, active) {
      if (!active || !this.enabled || this.bgmChangeActive) {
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
      if (!this.enabled) return;
      if (SE_FILES[name] && this.playSE(name)) return;
      switch (name) {
        case 'select': this.tone(620, 740, 0.055, 'square', 0.055); break;
        case 'cursor': this.tone(540, 620, 0.04, 'triangle', 0.045); break;
        case 'start':
          this.tone(523.25, 523.25, 0.07, 'square', 0.07, 0);
          this.tone(659.25, 659.25, 0.07, 'square', 0.07, 0.07);
          this.tone(783.99, 1046.5, 0.16, 'triangle', 0.095, 0.14);
          break;
        case 'jump': this.tone(240, 520, 0.11, 'square', 0.06); break;
        case 'stick': this.tone(420, 140, 0.09, 'sawtooth', 0.06); break;
        case 'colorbat':
          this.tone(320, 95, 0.11, 'sawtooth', 0.075);
          this.tone(640, 180, 0.06, 'triangle', 0.06, 0.02);
          break;
        case 'ribbon':
          this.tone(680, 980, 0.10, 'triangle', 0.065);
          this.tone(920, 520, 0.08, 'sine', 0.05, 0.04);
          break;
        case 'harisen':
          this.tone(860, 180, 0.075, 'square', 0.08);
          this.tone(540, 120, 0.06, 'sawtooth', 0.055, 0.02);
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
        case 'playerDead':
          this.tone(260, 140, 0.18, 'sawtooth', 0.085, 0);
          this.tone(140, 65, 0.34, 'sawtooth', 0.085, 0.16);
          break;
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
      itachi:   { w: 24, h: 16, hp: 5,  vx: -58, ground: true,  score: 320, boss: false },
      sika:     { w: 28, h: 24, hp: 6,  vx: -42, ground: true,  score: 360, boss: false },
      boar:     { w: 26, h: 18, hp: 6,  vx: -30, ground: true,  score: 350, boss: false },
      snake:    { w: 26, h: 20, hp: 7,  vx: -36, ground: true,  score: 450, boss: false },
      bear:     { w: 32, h: 30, hp: 10, vx: -24, ground: true,  score: 500, boss: false },
      bossBear: { w: 46, h: 42, hp: 11, vx: -34, ground: true,  score: 2000, boss: true },
      pigeon:   { w: 18, h: 14, hp: 3,  vx: -48, ground: false, score: 150, boss: false },
      crow:     { w: 20, h: 16, hp: 4,  vx: -40, ground: false, score: 250, boss: false },
      bat:      { w: 22, h: 16, hp: 4,  vx: -54, ground: false, score: 280, boss: false },
      turtle:   { w: 22, h: 20, hp: 6,  vx: -28, ground: true,  score: 320, boss: false },
      monkey:   { w: 22, h: 24, hp: 5,  vx: -62, ground: true,  score: 340, boss: false },
      lastBoss1:{ w: 30, h: 46, hp: 30, vx: -46, ground: true,  score: 5000, boss: true },
      lastBoss2:{ w: 30, h: 46, hp: 30, vx: -40, ground: true,  score: 5000, boss: true },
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

    // ステージごとの小ボス設定（名前・会話セリフ・会話用立ち絵付き）
    const miniBossMap = {
      1: {
        kind: 'mouse',
        name: 'ネズミ親分',
        portrait: 'assets/pic/Stage1_boss.png',
        lines: [
          'チュー！なんだお前は！わしを誰だと思っている！',
          'この町のボスだぞ！思い知らせてやる！',
        ],
        retryLines: [
          'チューハハ！また懲りずに来たのか！',
          '何度来ても、わしの勝ちだぞ！',
        ],
        defeatLines: [
          'チューッ…！まさかわしが負けるとは…',
          '覚えておれよ！ここは通してやる！',
        ],
      },
      2: {
        kind: 'pigeon',
        name: '非行バト',
        portrait: 'assets/pic/Stage2_boss.png',
        lines: [
          'ポッポー！なまいきなガキんちょだな！',
          'ちょっと跳ねてみろよ',
        ],
        retryLines: [
          'ポッポー！まだヤラれ足りねぇのかよ？',
          '今度はもっと早くブッ飛ばしてやるぜ！',
        ],
        defeatLines: [
          'ポッポ…っ！早ぇじゃねぇか…！',
          'くそっ、負けを認めてやるよ。行けよ！',
        ],
      },
      3: {
        kind: 'crow',
        name: '盗人カラス',
        portrait: 'assets/pic/Stage3_boss.png',
        lines: [
          'カッカー！あんたいいもん持ってるな！',
          'そいつをいただくとするか',
        ],
        retryLines: [
          'カッカー！悔しくて戻ってきたのか？',
          'お宝はそう簡単には渡さねぇぜ！',
        ],
        defeatLines: [
          'カッカーッ！見破られたか…！',
          'まいったな、このお宝は返してやるよ！',
        ],
      },
      4: {
        kind: 'tanuki',
        name: 'ヤンキーウサギ',
        portrait: 'assets/pic/Stage4_boss.png',
        lines: [
          'あらら～こんなジャリガキがこんなところでなにしてるの？',
          'お金かしてくんない？',
        ],
        retryLines: [
          'あらら〜？またお金かしに来たの？',
          'しつこいコはキライじゃないわよ♪',
        ],
        defeatLines: [
          'きゃっ…！あんた、なかなかやるじゃん！',
          '今日は見逃してあげるわ、先に行きな！',
        ],
      },
      5: {
        kind: 'tanuki',
        name: '化かしタヌキ',
        portrait: 'assets/pic/Stage5_boss.png',
        lines: [
          'ポンポーン！これは化かし甲斐のある子どもだな',
          'タヌキの技術をみるがいい',
        ],
        retryLines: [
          'ポンポーン！またダマされに来たのかえ？',
          '今度もわしの化け術、見破れるかな？',
        ],
        defeatLines: [
          'むむっ…わしの化け術を見破るとは…！',
          'あっぱれじゃ！道を開けてやるぞ！',
        ],
      },
      6: {
        kind: 'boar',
        name: 'スパイシカ',
        portrait: 'assets/pic/Stage6_boss.png',
        lines: [
          '・・・尾行がバレちゃったら仕方ないわね！',
          '観念しなさい！',
        ],
        retryLines: [
          '・・・もう一度挑むなんて度胸があるわね',
          'でも次はもっと手厳しいわよ！',
        ],
        defeatLines: [
          '・・・暗号を解読されるなんて完敗ね。',
          '任務失敗よ、好きに通っていいわ！',
        ],
      },
      7: {
        kind: 'wolf',
        name: '暴君いたち',
        portrait: 'assets/pic/Stage7_boss.png',
        lines: [
          'ヒヒヒ！美味しそうな子供だな',
          'さっそくいただくとしようか',
        ],
        retryLines: [
          'ヒヒヒ！自分からおかわりに来るとはな！',
          '今度こそ残さずいただくぞ！',
        ],
        defeatLines: [
          'きっ…きさま、計算が速すぎる…！',
          '今日は腹いっぱいだ、退いてやるよ！',
        ],
      },
      8: {
        kind: 'boar',
        name: '暴れイノシシ',
        portrait: 'assets/pic/Stage8_boss.png',
        lines: [
          'フガー！目の前をうろちょろと・・動くなよ',
          'この牙で料理してやる！',
        ],
        retryLines: [
          'フガー！懲りねぇヤツだな！',
          '今度こそぶっ飛ばしてやるぞー！',
        ],
        defeatLines: [
          'フガッ…！おれの突進を押し返すとは…！',
          '完敗だ…先へ進んでいいぞ！',
        ],
      },
      9: {
        kind: 'bossBear',
        name: 'ヘビキング',
        portrait: 'assets/pic/Stage9_boss.png',
        lines: [
          'シャーー！気軽に話しかけよって',
          'わたしを誰だと思っている！毒の威力を思い知るがいい！',
        ],
        retryLines: [
          'シャーー！命知らずにもまた来たか…',
          '今度こそ毒の底力を見せてやろう！',
        ],
        defeatLines: [
          'シャアァ…！このわたしが負けるとは…！',
          '見事な知恵だ…通り抜けるがいい…！',
        ],
      },
      10: {
        kind: 'bossBear',
        name: 'クマキング',
        portrait: 'assets/pic/Stage10_boss.png',
        lines: [
          'グォォォ！生態系ナンバーワンの力を思い知れ！',
        ],
        retryLines: [
          'グォォォ！まだ立ち上がるとはな…！',
          'その根性、最後の全力で受け止めてやろう！',
        ],
        defeatLines: [
          'グォォ…！見事だ、お前たちの勝ちだ…！',
          '胸を張って最後のゴールへ向かえ！！',
        ],
      },
    };
    // ミニゲームありのボスをクリアポータル（ゴール）手前の「足場の上」に配置
    const mbInfo = miniBossMap[def.id] || {
      kind: 'dog',
      name: '小ボス',
      portrait: 'assets/pic/Stage1_boss.png',
      lines: ['クイズで勝負だ！'],
    };
    const mbW = mbInfo.kind === 'bossBear' ? 46 : 30;
    const mbH = mbInfo.kind === 'bossBear' ? 42 : 28;
    const targetMbX = Math.max(480, def.goal.x - 165);
    const groundSolids = def.solids.filter((s) => (s.kind === 'ground' || s.kind === 'brick') && s.w >= mbW + 24);
    const candidateSolids = groundSolids.length > 0 ? groundSolids : def.solids.filter((s) => s.w >= mbW + 12);
    let mbSolid = candidateSolids[0] || { x: 0, y: 224, w: def.width || 480, h: 46, kind: 'ground' };
    let bestScore = Infinity;
    for (const s of candidateSolids) {
      const inside = targetMbX >= s.x && targetMbX + mbW <= s.x + s.w;
      const dist = inside ? 0 : Math.min(Math.abs(targetMbX - s.x), Math.abs(targetMbX - (s.x + s.w)));
      // 足場が十分広いほど優先し、穴の上や極端に狭い足場を避ける
      const score = dist + (s.w < 120 ? 180 : 0) + (s.kind === 'brick' ? 12 : 0);
      if (score < bestScore) {
        bestScore = score;
        mbSolid = s;
      }
    }
    const leftPad = Math.min(40, Math.floor((mbSolid.w - mbW) * 0.35));
    const rightPad = Math.min(68, Math.floor((mbSolid.w - mbW) * 0.25));
    const mbMaxX = Math.min(mbSolid.x + mbSolid.w - mbW - rightPad, def.goal.x - mbW - 44);
    const mbX = Math.max(mbSolid.x + leftPad, Math.min(mbMaxX, targetMbX));
    const mbGroundY = mbSolid.y;
    const mb = def.isLastStage ? null : {
      kind: mbInfo.kind,
      name: mbInfo.name,
      portrait: mbInfo.portrait,
      lines: mbInfo.lines || ['クイズで勝負だ！'],
      retryLines: mbInfo.retryLines || null,
      defeatLines: mbInfo.defeatLines || null,
      line: (mbInfo.lines && mbInfo.lines[0]) || 'クイズで勝負だ！',
      x: mbX,
      y: mbGroundY - mbH,
      groundY: mbGroundY,
      groundLeft: mbSolid.x,
      groundRight: mbSolid.x + mbSolid.w,
      w: mbW,
      h: mbH,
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

    // 無敵・武器・回復・1UPアイテムの出現数を全ステージで厳格に制限
    // （無敵: 最大1個 / 武器: 各最大1個 / 1UP: 最大1個 / 回復ハート: 最大2個）
    const rawItems = def.items.map((it, i) => ({ ...it, collected: false, phase: i * 0.7 }));
    const itemsCopy = [];
    let invCount = 0;
    let wACount = 0;
    let wBCount = 0;
    let healCount = 0;
    let oneupCount = 0;
    const canAddItem = (kind) => {
      if (kind === 'invincible') { if (invCount >= 1) return false; invCount += 1; return true; }
      if (kind === 'weaponA')    { if (wACount >= 1) return false;  wACount += 1;  return true; }
      if (kind === 'weaponB')    { if (wBCount >= 1) return false;  wBCount += 1;  return true; }
      if (kind === 'heal')       { if (healCount >= 2) return false; healCount += 1; return true; }
      if (kind === 'oneup')      { if (oneupCount >= 1) return false; oneupCount += 1; return true; }
      return true;
    };
    for (const it of rawItems) {
      if (!canAddItem(it.kind)) continue;
      itemsCopy.push(it);
    }

    // マリオ風「下から叩いて壊せるレンガ／？アイテムブロック」（18x18、歩行時は当たらず・ジャンプで上にも乗りやすい高さ）
    const rawBlocks = def.id === 1
      ? [
        { x: 112, y: 158, kind: 'brick' },
        { x: 132, y: 158, kind: 'question', drop: 'coin' },
        { x: 152, y: 158, kind: 'brick' },
        { x: 452, y: 158, kind: 'brick' },
        { x: 472, y: 158, kind: 'question', drop: 'coin' },
        { x: 492, y: 158, kind: 'brick' },
        { x: 1036, y: 158, kind: 'brick' },
        { x: 1056, y: 158, kind: 'question', drop: 'weaponA' },
        { x: 1076, y: 158, kind: 'brick' },
        { x: 1620, y: 158, kind: 'brick' },
        { x: 1640, y: 158, kind: 'question', drop: 'coin' },
        { x: 1660, y: 158, kind: 'brick' },
        { x: 2120, y: 158, kind: 'brick' },
        { x: 2140, y: 158, kind: 'question', drop: 'heal' },
        { x: 2160, y: 158, kind: 'brick' },
        { x: 2660, y: 158, kind: 'brick' },
        { x: 2680, y: 158, kind: 'question', drop: 'coin' },
        { x: 2700, y: 158, kind: 'brick' },
        { x: 3560, y: 158, kind: 'brick' },
        { x: 3580, y: 158, kind: 'question', drop: 'invincible' },
        { x: 3600, y: 158, kind: 'brick' },
        { x: 3920, y: 158, kind: 'brick' },
        { x: 3940, y: 158, kind: 'question', drop: 'coin' },
        { x: 3960, y: 158, kind: 'brick' },
        { x: 4480, y: 158, kind: 'brick' },
        { x: 4500, y: 158, kind: 'question', drop: 'oneup' },
        { x: 4520, y: 158, kind: 'brick' },
      ]
      : [
        { x: 120, y: 158, kind: 'brick' },
        { x: 140, y: 158, kind: 'question', drop: 'coin' },
        { x: 160, y: 158, kind: 'brick' },
        { x: 452, y: 158, kind: 'brick' },
        { x: 472, y: 158, kind: 'question', drop: 'coin' },
        { x: 492, y: 158, kind: 'brick' },
        { x: 1036, y: 158, kind: 'brick' },
        { x: 1056, y: 158, kind: 'question', drop: 'weaponA' },
        { x: 1076, y: 158, kind: 'brick' },
        { x: 1620, y: 158, kind: 'brick' },
        { x: 1640, y: 158, kind: 'question', drop: 'coin' },
        { x: 1660, y: 158, kind: 'brick' },
        { x: 2120, y: 158, kind: 'brick' },
        { x: 2140, y: 158, kind: 'question', drop: 'heal' },
        { x: 2160, y: 158, kind: 'brick' },
        { x: 2660, y: 158, kind: 'brick' },
        { x: 2680, y: 158, kind: 'question', drop: 'coin' },
        { x: 2700, y: 158, kind: 'brick' },
        { x: 3560, y: 158, kind: 'brick' },
        { x: 3580, y: 158, kind: 'question', drop: 'invincible' },
        { x: 3600, y: 158, kind: 'brick' },
        { x: 3920, y: 158, kind: 'brick' },
        { x: 3940, y: 158, kind: 'question', drop: 'coin' },
        { x: 3960, y: 158, kind: 'brick' },
        { x: 4480, y: 158, kind: 'brick' },
        { x: 4500, y: 158, kind: 'question', drop: 'oneup' },
        { x: 4520, y: 158, kind: 'brick' },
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
      // 地面から2段目が高すぎる場合（72px超）は登りやすい中間足場を自動追加
      if (224 - (t3.y + 42) > 72) {
        solidsCopy.push({ x: t3.x - 150, y: t3.y + 84, w: 70, h: 12, kind: 'platform' });
      }
      solidsCopy.push({ x: t3.x, y: t3.y, w: 78, h: 12, kind: 'platform' });
      if (canAddItem(t3.item)) {
        itemsCopy.push({ kind: t3.item, x: t3.x + 39, y: t3.y - 18, collected: false, phase: 1.5 });
      }
      coinsCopy.push({ x: t3.x + 10, y: t3.y - 18, collected: false, phase: 0.3 });
      coinsCopy.push({ x: t3.x + 68, y: t3.y - 18, collected: false, phase: 0.9 });
    }

    // 上下に重なっている不要な足場を整理（近い高さで重なる場合は下の足場を削除）
    const dedupedSolids = solidsCopy.filter((s, idx) => {
      if (s.kind !== 'platform') return true;
      return !solidsCopy.some((other, j) => {
        if (j === idx || other.kind !== 'platform') return false;
        const overlapX = s.x < other.x + other.w && s.x + s.w > other.x;
        if (!overlapX) return false;
        // 他の足場がすぐ上（32px以内）にある、または同じ高さで後の要素なら下側を削除
        return (other.y < s.y && s.y - other.y < 32) || (other.y === s.y && j > idx);
      });
    });

    // アイテムが足場にめり込んでいる場合は、足場のすぐ上へ自動補正
    for (const it of itemsCopy) {
      for (const s of dedupedSolids) {
        if (s.kind !== 'platform') continue;
        if (it.x >= s.x - 10 && it.x <= s.x + s.w + 10 && it.y > s.y - 16 && it.y < s.y + s.h + 14) {
          it.y = s.y - 18;
        }
      }
    }

    // アイテム同士・アイテムとコインの重なりを全ステージで自動防止（武器・ハートアイコンの視認性確保）
    for (let i = 0; i < itemsCopy.length; i++) {
      for (let j = i + 1; j < itemsCopy.length; j++) {
        const a = itemsCopy[i];
        const b = itemsCopy[j];
        if (Math.abs(a.x - b.x) < 34 && Math.abs(a.y - b.y) < 30) {
          b.x += 36;
        }
      }
    }
    const cleanCoins = coinsCopy.filter((c) =>
      !itemsCopy.some((it) => Math.abs(c.x - it.x) < 38 && Math.abs(c.y - it.y) < 34)
    );

    const stageEnemies = def.enemies.map(([kind, x, gy, minX, maxX, phase]) => createAnimalEnemy(kind, x, gy, minX, maxX, phase));
    // 中盤に高HPの中ボス（足場の内側だけで行動するように範囲を厳密に制限）
    const bossGroundSolids = dedupedSolids.filter((s) => s.kind === 'ground' || s.kind === 'brick');
    const findBossSolid = (targetX) => {
      let best = bossGroundSolids.find((s) => targetX >= s.x && targetX <= s.x + s.w);
      if (best) return best;
      let bestDist = Infinity;
      for (const s of bossGroundSolids) {
        const d = Math.min(Math.abs(targetX - s.x), Math.abs(targetX - (s.x + s.w)));
        if (d < bestDist) { bestDist = d; best = s; }
      }
      return best || { x: 0, y: def.goal.y + def.goal.h, w: def.width, h: 46, kind: 'ground' };
    };
    const targetBossX = def.checkpoint ? Math.max(420, def.checkpoint.x - 170) : Math.max(480, Math.round(def.width * 0.46));
    const midBossSolid = findBossSolid(targetBossX);
    const midBossMinX = midBossSolid.x + 10;
    const midBossMaxX = Math.max(midBossMinX + 52, midBossSolid.x + midBossSolid.w - 10);
    const midBossX = Math.max(midBossMinX, Math.min(midBossMaxX - 46, targetBossX));
    if (!stageEnemies.some((e) => e.boss)) {
      const stageRepMap = {
        1:  'dog',
        2:  'mouse',
        3:  'crow',
        4:  'tanuki',
        5:  'itachi',
        6:  'sika',
        7:  'wolf',
        8:  'boar',
        9:  'snake',
        10: 'bear',
      };
      const repKind = stageRepMap[def.id] || 'dog';
      const isFly = repKind === 'crow' || repKind === 'pigeon' || repKind === 'bat';
      const repY = isFly ? midBossSolid.y - 92 : midBossSolid.y;
      const rep = createAnimalEnemy(repKind, midBossX, repY, midBossMinX, midBossMaxX, 0.0);
      rep.boss = true;
      rep.isRepBoss = true;
      // 大きさ1.5倍・動き1.3倍・体力5倍（以前の半分）
      rep.w = Math.round(rep.w * 1.5);
      rep.h = Math.round(rep.h * 1.5);
      rep.vx = rep.vx * 1.3;
      rep.maxHp = Math.max(1, Math.round((rep.maxHp || rep.hp || 4) * 5));
      rep.hp = rep.maxHp;
      if (!isFly) rep.y = midBossSolid.y - rep.h;
      rep.scoreValue = Math.round((rep.scoreValue || 250) * 2.5);
      stageEnemies.push(rep);
    } else if (!def.isLastStage) {
      // 既存ステージ定義（Stage9/10）の中ボスも中盤へ移動し、足場の外へ行かないようクランプ
      for (const e of stageEnemies) {
        if (!e.boss) continue;
        e.minX = midBossMinX;
        e.maxX = midBossMaxX;
        e.x = Math.max(midBossMinX, Math.min(midBossMaxX - e.w, midBossX));
        e.homeY = midBossSolid.y;
        e.y = midBossSolid.y - e.h;
      }
    }

    // ステージ2〜10にも強制ロック戦闘（ウェーブ制アリーナ）が未定義なら自動で2か所生成
    let arenasData = (def.arenas || []).map((a) => ({
      ...a,
      active: false,
      cleared: false,
      waveIndex: -1,
      waveEnemies: [],
      waves: a.waves.map((w) => w.map((e) => [...e])),
    }));
    if (!def.isLastStage && arenasData.length === 0) {
      const stageEnemyPool = {
        2:  [['mouse', 'mouse', 'pigeon'], ['pigeon', 'mouse', 'mouse']],
        3:  [['mouse', 'mouse', 'crow'],   ['crow', 'mouse', 'mouse']],
        4:  [['dog', 'tanuki', 'pigeon'],  ['tanuki', 'crow', 'dog']],
        5:  [['dog', 'tanuki', 'crow'],    ['tanuki', 'dog', 'dog']],
        6:  [['tanuki', 'sika', 'crow'],   ['itachi', 'wolf', 'sika']],
        7:  [['itachi', 'sika', 'bat'],    ['wolf', 'itachi', 'crow']],
        8:  [['itachi', 'boar', 'bat'],    ['snake', 'sika', 'bat']],
        9:  [['snake', 'sika', 'bat'],     ['snake', 'boar', 'itachi']],
        10: [['snake', 'boar', 'bat'],     ['wolf', 'snake', 'sika']],
      };
      const waveKinds = stageEnemyPool[def.id] || [['dog', 'mouse', 'pigeon'], ['tanuki', 'dog', 'mouse']];
      const groundList = dedupedSolids.filter((s) => s.kind === 'ground' && s.w >= 260);
      const makeSpanArena = (idx, leftX, rightX, groundY) => {
        const w = rightX - leftX;
        const triggerX = leftX + Math.round(w * 0.30);
        const makeWave = (kinds, offsetPhase) => kinds.map((kind, k) => {
          const isAir = kind === 'pigeon' || kind === 'crow' || kind === 'bat';
          const ex = leftX + 36 + Math.round(((w - 72) * k) / Math.max(1, kinds.length - 1));
          const ey = isAir ? Math.max(66, groundY - 94) : groundY;
          return [kind, ex, ey, leftX + 10, rightX - 10, offsetPhase + k * 0.6];
        });
        return {
          id: `auto_lock_${def.id}_${idx}`,
          triggerX,
          leftX,
          rightX,
          label: `LOCK BATTLE ${idx}`,
          active: false,
          cleared: false,
          waveIndex: -1,
          waveEnemies: [],
          waves: [
            makeWave(waveKinds[0], 0.2),
            makeWave(waveKinds[1], 0.9),
          ],
        };
      };
      if (groundList.length === 1 && groundList[0].w >= 1400) {
        // 電車ステージなど1枚の長い床は2区間に分割
        const s = groundList[0];
        arenasData.push(makeSpanArena(1, s.x + 520, s.x + 920, s.y));
        arenasData.push(makeSpanArena(2, s.x + 1500, s.x + 1900, s.y));
      } else {
        // 前半・後半でそれぞれ条件に合う広い足場を選択（小ボス・ゴール付近は避ける）
        const midX = def.width * 0.5;
        const firstCand = groundList.find((s) => s.x >= 240 && s.x + s.w * 0.5 < midX - 40) || groundList[0];
        const secondCand = groundList.find((s) => s !== firstCand && s.x >= midX && s.x + 320 < def.goal.x - 160) ||
          groundList.find((s) => s !== firstCand && s.x > (firstCand ? firstCand.x : 0));
        if (firstCand) {
          const lx = firstCand.x + 12;
          const rx = Math.min(firstCand.x + firstCand.w - 12, lx + 420);
          if (rx - lx >= 220) arenasData.push(makeSpanArena(1, lx, rx, firstCand.y));
        }
        if (secondCand) {
          const lx = secondCand.x + 12;
          const rx = Math.min(secondCand.x + secondCand.w - 12, lx + 420, mb.x - 90, def.goal.x - 140);
          if (rx - lx >= 220) arenasData.push(makeSpanArena(2, lx, rx, secondCand.y));
        }
      }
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
      solids: dedupedSolids,
      coins: cleanCoins,
      items: itemsCopy,
      enemies: stageEnemies,
      props: (def.props || []).map((pr) => ({ ...pr })),
      arenas: arenasData,
      springs: (def.springs || []).map((sp) => ({ ...sp, w: 28, h: 12, anim: 0 })),
      switches: (def.switches || []).map((sw) => ({ ...sw, w: 22, h: 12, pressed: false })),
      shutters: (def.shutters || []).map((sh) => ({ ...sh, openProgress: 0, open: false })),
      breakables: (def.breakables || []).map((bw) => {
        const drop = (bw.drop && bw.drop !== 'coin' && !canAddItem(bw.drop)) ? 'coin' : bw.drop;
        return { ...bw, drop, maxHp: bw.hp, broken: false, hitFlash: 0 };
      }),
      blocks: blocks.map((bl) => {
        const drop = (bl.drop && bl.drop !== 'coin' && !canAddItem(bl.drop)) ? 'coin' : bl.drop;
        return { ...bl, drop, w: 18, h: 18, broken: false, used: false, bumpAnim: 0 };
      }),
      motes,
    };
  }

  /* =====================================================================
     キャラクター描画ヘルパー
     ===================================================================== */
  let _spriteTintCanvas = null;
  function drawCharacterSprite(targetCtx, charId, opts) {
    const {
      x = 0, y = 0, facing = 1, grounded = true,
      vx = 0, vy = 0, animTime = 0, attacking = false, attackProgress = 0,
      hurting = false, transformed = false, starTint = null, flashColor = null, scale = 1, time = 0,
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
      if (flashColor) {
        // 透明点滅ではなくキャラのシルエットだけを赤く光らせる
        const tw = Math.max(1, Math.ceil(drawW));
        const th = Math.max(1, Math.ceil(drawH));
        if (!_spriteTintCanvas) _spriteTintCanvas = document.createElement('canvas');
        if (_spriteTintCanvas.width !== tw || _spriteTintCanvas.height !== th) {
          _spriteTintCanvas.width = tw;
          _spriteTintCanvas.height = th;
        }
        const tctx = _spriteTintCanvas.getContext('2d');
        tctx.imageSmoothingEnabled = false;
        tctx.globalCompositeOperation = 'source-over';
        tctx.clearRect(0, 0, tw, th);
        tctx.drawImage(img, col * sw, row * sh, sw, sh, 0, 0, tw, th);
        tctx.globalCompositeOperation = 'source-atop';
        tctx.fillStyle = flashColor;
        tctx.fillRect(0, 0, tw, th);
        tctx.globalCompositeOperation = 'source-over';
        targetCtx.drawImage(_spriteTintCanvas, -drawW / 2, -drawH * 0.96, drawW, drawH);
      } else {
        targetCtx.drawImage(
          img,
          col * sw, row * sh, sw, sh,
          -drawW / 2, -drawH * 0.96, drawW, drawH
        );
      }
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
    rotateNotice: document.getElementById('rotate-notice'),
    btnRotateOk: document.getElementById('btn-rotate-ok'),
    btnStart: document.getElementById('btn-start'),
    btnTitleStages: document.getElementById('btn-title-stages'),
    btnPause: document.getElementById('btn-pause'),
    btnDebug: document.getElementById('btn-debug'),
    btnResume: document.getElementById('btn-resume'),
    btnRestart: document.getElementById('btn-restart'),
    btnPauseStages: document.getElementById('btn-pause-stages'),
    btnSound: document.getElementById('btn-sound'),
    btnPauseTitle: document.getElementById('btn-pause-title'),
    sliderBgm: document.getElementById('slider-bgm'),
    valBgm: document.getElementById('val-bgm'),
    sliderSe: document.getElementById('slider-se'),
    valSe: document.getElementById('val-se'),
    btnClearNext: document.getElementById('btn-clear-next'),
    btnClearShop: document.getElementById('btn-clear-shop'),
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
    overlayJanken: document.getElementById('overlay-janken'),
    jankenBossImg: document.getElementById('janken-boss-img'),
    jankenBossName: document.getElementById('janken-boss-name'),
    jankenHint: document.getElementById('janken-hint'),
    jankenPlayerLabel: document.getElementById('janken-player-label'),
    jankenPlayerHand: document.getElementById('janken-player-hand'),
    jankenPlayerText: document.getElementById('janken-player-text'),
    jankenBossHand: document.getElementById('janken-boss-hand'),
    jankenBossText: document.getElementById('janken-boss-text'),
    jankenResult: document.getElementById('janken-result'),
    jankenButtons: Array.from(document.querySelectorAll('#janken-choices .janken-btn')),
    jankenHandBoxes: Array.from(document.querySelectorAll('#overlay-janken .janken-hand-box')),
    cutinPlayerImg: document.getElementById('cutin-player-img'),
    cutinBossImg: document.getElementById('cutin-boss-img'),
    cutinBossName: document.getElementById('cutin-boss-name'),
    cutinPage: document.getElementById('cutin-page'),
    cutinBossLine: document.getElementById('cutin-boss-line'),
    overlayQuiz: document.getElementById('overlay-quiz'),
    battleCanvas: document.getElementById('battle-canvas'),
    battlePlayerName: document.getElementById('battle-player-name'),
    battleBossBar: document.getElementById('battle-boss-bar'),
    overlayPause: document.getElementById('overlay-pause'),
    overlayClear: document.getElementById('overlay-clear'),
    overlayShop: document.getElementById('overlay-shop'),
    shopHpPill: document.getElementById('shop-hp-pill'),
    shopCoinVal: document.getElementById('shop-coin-val'),
    shopMessage: document.getElementById('shop-message'),
    shopSlots: document.getElementById('shop-slots'),
    btnShopNext: document.getElementById('btn-shop-next'),
    shopConfirm: document.getElementById('shop-confirm'),
    shopConfirmText: document.getElementById('shop-confirm-text'),
    btnShopYes: document.getElementById('btn-shop-yes'),
    btnShopNo: document.getElementById('btn-shop-no'),
    overlayGameover: document.getElementById('overlay-gameover'),
    quizBossName: document.getElementById('quiz-boss-name'),
    quizComboFx: document.getElementById('quiz-combo-fx'),
    quizComboCount: document.getElementById('quiz-combo-count'),
    quizComboBonus: document.getElementById('quiz-combo-bonus'),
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
    playHud: document.getElementById('play-hud'),
    hudHp: document.getElementById('hud-hp'),
    hudLives: document.getElementById('hud-lives'),
    hudCoins: document.getElementById('hud-coins'),
    hudScore: document.getElementById('hud-score'),
    hudStage: document.getElementById('hud-stage'),
    hudWave: document.getElementById('hud-wave'),
    waveCutin: document.getElementById('wave-cutin'),
    waveCutinText: document.getElementById('wave-cutin-text'),
    hudWeapon: document.getElementById('hud-weapon'),
    hudWeaponBar: document.getElementById('hud-weapon-bar'),
    hudWeaponIcon: document.getElementById('hud-weapon-icon'),
    hudWeaponName: document.getElementById('hud-weapon-name'),
    clearKicker: document.getElementById('clear-kicker'),
    resRowTime: document.getElementById('res-row-time'),
    resRowScore: document.getElementById('res-row-score'),
    resRowDefeated: document.getElementById('res-row-defeated'),
    resRowDamage: document.getElementById('res-row-damage'),
    resTime: document.getElementById('res-time'),
    resScore: document.getElementById('res-score'),
    resDefeated: document.getElementById('res-defeated'),
    resDamage: document.getElementById('res-damage'),
    resRankBadge: document.getElementById('res-rank-badge'),
    resRankLetter: document.getElementById('res-rank-letter'),
    clearTitle: document.getElementById('clear-title'),
    clearSummary: document.getElementById('clear-summary'),
    gameoverSummary: document.getElementById('gameover-summary'),
    charBoy: document.getElementById('char-boy'),
    charGirl: document.getElementById('char-girl'),
    previewBoy: document.getElementById('preview-boy'),
    previewGirl: document.getElementById('preview-girl'),
    btnCharConfirm: document.getElementById('btn-char-confirm'),
    debugOverlay: document.getElementById('debug-overlay'),
    debugText: document.getElementById('debug-text'),
    btnDebugJanken: document.getElementById('btn-debug-janken'),
    btnDebugQuickdraw: document.getElementById('btn-debug-quickdraw'),
    btnDebugShell: document.getElementById('btn-debug-shell'),
    btnDebugWhack: document.getElementById('btn-debug-whack'),
    btnDebugSpot: document.getElementById('btn-debug-spot'),
    btnDebugFlash: document.getElementById('btn-debug-flash'),
    btnDebugCompare: document.getElementById('btn-debug-compare'),
    btnDebugMash: document.getElementById('btn-debug-mash'),
    btnDebugRush: document.getElementById('btn-debug-rush'),
    btnDebugStory: document.getElementById('btn-debug-story'),
    btnDebugCutin: document.getElementById('btn-debug-cutin'),
    btnDebugEnding: document.getElementById('btn-debug-ending'),
    overlayStory: document.getElementById('overlay-story'),
    overlayOpening: document.getElementById('overlay-opening'),
    openingImg: document.getElementById('opening-img'),
    openingTv: document.getElementById('opening-tv'),
    openingSpeaker: document.getElementById('opening-speaker'),
    openingText: document.getElementById('opening-text'),
    btnOpeningSkip: document.getElementById('btn-opening-skip'),
    storyCanvas: document.getElementById('story-canvas'),
    storyBadge: document.getElementById('story-badge'),
    storyCaption: document.getElementById('story-caption'),
    quizUiWrap: document.getElementById('quiz-ui-wrap'),
    mashPanel: document.getElementById('mash-panel'),
    mashStatus: document.getElementById('mash-status'),
    mashTime: document.getElementById('mash-time'),
    mashBar: document.getElementById('mash-bar'),
    btnMashPush: document.getElementById('btn-mash-push'),
    overlayCompare: document.getElementById('overlay-compare'),
    compareIntro: document.getElementById('compare-intro'),
    compareStage: document.getElementById('compare-stage'),
    compareHint: document.getElementById('compare-hint'),
    compareProgress: document.getElementById('compare-progress'),
    compareTime: document.getElementById('compare-time'),
    compareLeft: document.getElementById('compare-left'),
    compareRight: document.getElementById('compare-right'),
    compareStatus: document.getElementById('compare-status'),
    btnCompareStart: document.getElementById('btn-compare-start'),
    compareBtns: Array.from(document.querySelectorAll('#overlay-compare .compare-btn')),
    overlayFlash: document.getElementById('overlay-flash'),
    flashIntro: document.getElementById('flash-intro'),
    flashStage: document.getElementById('flash-stage'),
    flashHint: document.getElementById('flash-hint'),
    flashTimerBar: document.getElementById('flash-timer-bar'),
    flashStatus: document.getElementById('flash-status'),
    btnFlashStart: document.getElementById('btn-flash-start'),
    flashSlots: Array.from(document.querySelectorAll('#flash-slots .flash-slot')),
    flashBtns: Array.from(document.querySelectorAll('#flash-pad .flash-btn')),
    overlaySpot: document.getElementById('overlay-spot'),
    spotIntro: document.getElementById('spot-intro'),
    spotStage: document.getElementById('spot-stage'),
    spotHint: document.getElementById('spot-hint'),
    spotTime: document.getElementById('spot-time'),
    spotStatus: document.getElementById('spot-status'),
    btnSpotStart: document.getElementById('btn-spot-start'),
    spotItems: Array.from(document.querySelectorAll('#spot-grid .spot-item')),
    overlayWhack: document.getElementById('overlay-whack'),
    whackIntro: document.getElementById('whack-intro'),
    whackStage: document.getElementById('whack-stage'),
    whackHint: document.getElementById('whack-hint'),
    whackHits: document.getElementById('whack-hits'),
    whackTime: document.getElementById('whack-time'),
    whackStatus: document.getElementById('whack-status'),
    btnWhackStart: document.getElementById('btn-whack-start'),
    whackHoles: Array.from(document.querySelectorAll('#whack-grid .whack-hole')),
    overlayShell: document.getElementById('overlay-shell'),
    shellIntro: document.getElementById('shell-intro'),
    shellStage: document.getElementById('shell-stage'),
    shellHint: document.getElementById('shell-hint'),
    shellStatus: document.getElementById('shell-status'),
    btnShellStart: document.getElementById('btn-shell-start'),
    shellCups: [
      document.getElementById('shell-cup-0'),
      document.getElementById('shell-cup-1'),
      document.getElementById('shell-cup-2'),
    ],
    btnDebugQuiz: document.getElementById('btn-debug-quiz'),
    overlayQuickdraw: document.getElementById('overlay-quickdraw'),
    qdIntro: document.getElementById('qd-intro'),
    qdStage: document.getElementById('qd-stage'),
    btnQdStart: document.getElementById('btn-qd-start'),
    qdPlayerImg: document.getElementById('qd-player-img'),
    qdSignal: document.getElementById('qd-signal'),
    qdStatus: document.getElementById('qd-status'),
    qdTime: document.getElementById('qd-time'),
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
    walletCoins: 0,
    score: 0,
    comboCount: 0,
    comboTimer: 0,
    comboPopAnim: 0,
    lives: CONFIG.PHYSICS.INITIAL_LIVES,
    upgrades: null,
    _shopTab: 'basic',
    _shopCursor: 0,
    _shopItems: [],
    _shopMsgTimer: null,
    _shopConfirmIdx: -1,
    _shopConfirmChoice: 0,
    countdownTimerId: null,
    transformTimerId: null,
    transformAnimTimer: 0,
    transformAnimDuration: 1.56,
    transformAnimFrameMs: 0.115,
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
      AudioFX.loadSavedVolumes();
      Input.init();
      Input.onFirstInteraction = () => AudioFX.unlock();
      // iOS Safari 対策: 最初の画面タップ・キー押下でも確実にアンロック＆SE事前ロード
      const unlockOnce = () => AudioFX.unlock();
      window.addEventListener('touchstart', unlockOnce, { once: true, passive: true });
      window.addEventListener('mousedown', unlockOnce, { once: true, passive: true });
      window.addEventListener('keydown', unlockOnce, { once: true, passive: true });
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

      // ボス撃破後シーン（エンディングストーリー → エンドロール）へのショートカット
      const endBtn = document.createElement('button');
      endBtn.type = 'button';
      endBtn.className = 'stage-tile-btn';
      endBtn.innerHTML = `<span class="stage-tile-num">ENDING</span><span class="stage-tile-name">ボス撃破後</span>`;
      endBtn.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.play('select');
        this.startEndingStory(() => {
          this.showEnding();
        });
      });
      ui.stageGrid.appendChild(endBtn);
    },

    _refreshStageSelectHighlight() {
      const buttons = ui.stageGrid.querySelectorAll('.stage-tile-btn');
      buttons.forEach((btn) => {
        const idx = Number(btn.dataset.stageIndex);
        btn.classList.toggle('current', idx === this.currentStageIndex);
      });
    },

    requestMobileLandscapeFullscreen() {
      const isTouch = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
        ('ontouchstart' in window);
      if (!isTouch) return;
      const el = document.documentElement;
      try {
        const req = el.requestFullscreen || el.webkitRequestFullscreen;
        if (req && !document.fullscreenElement && !document.webkitFullscreenElement) {
          const res = req.call(el);
          if (res && typeof res.then === 'function') {
            res.then(() => {
              if (screen.orientation && typeof screen.orientation.lock === 'function') {
                screen.orientation.lock('landscape').catch(() => {});
              }
            }).catch(() => {});
          }
        } else if (screen.orientation && typeof screen.orientation.lock === 'function') {
          screen.orientation.lock('landscape').catch(() => {});
        }
      } catch (_) {}
    },

    _bindUI() {
      if (ui.btnRotateOk) {
        ui.btnRotateOk.addEventListener('click', () => {
          AudioFX.unlock();
          this.requestMobileLandscapeFullscreen();
          if (ui.rotateNotice) {
            ui.rotateNotice.classList.add('is-dismissed');
            ui.rotateNotice.setAttribute('aria-hidden', 'true');
          }
          if (AudioFX.enabled) {
            if (this.mode === 'title') {
              AudioFX.playTitleBGM();
            } else if (AudioFX.bgmWanted) {
              AudioFX.syncBGMForState(false);
            }
          }
        });
      }

      ui.btnStart.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.stopBGM();
        this.requestMobileLandscapeFullscreen();
        AudioFX.play('select');
        this.currentStageIndex = 0;
        this.startOpeningStory();
      });

      if (ui.overlayOpening) {
        ui.overlayOpening.addEventListener('click', () => {
          if (this.mode === 'opening') {
            AudioFX.unlock();
            this.advanceOpeningStory();
          }
        });
      }

      if (ui.btnOpeningSkip) {
        ui.btnOpeningSkip.addEventListener('click', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          this.finishOpeningStory();
        });
      }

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
        AudioFX.play('select');
        this.requestMobileLandscapeFullscreen();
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

      if (ui.btnPauseTitle) {
        ui.btnPauseTitle.addEventListener('click', () => {
          AudioFX.unlock();
          AudioFX.play('select');
          AudioFX.stopSpeech();
          AudioFX.updateInvincibleBGM(0, false);
          AudioFX.stopBGM();
          this.setMode('title');
        });
      }

      if (ui.sliderBgm) {
        ui.sliderBgm.addEventListener('input', () => {
          AudioFX.unlock();
          const v = Number(ui.sliderBgm.value);
          AudioFX.setBGMVolumePercent(v);
          if (ui.valBgm) ui.valBgm.textContent = String(AudioFX.bgmVolumePct);
        });
      }

      if (ui.sliderSe) {
        ui.sliderSe.addEventListener('input', () => {
          AudioFX.unlock();
          const v = Number(ui.sliderSe.value);
          AudioFX.setSEVolumePercent(v);
          if (ui.valSe) ui.valSe.textContent = String(AudioFX.seVolumePct);
        });
        ui.sliderSe.addEventListener('change', () => {
          AudioFX.unlock();
          AudioFX.play('cursor');
        });
      }

      ui.btnClearNext.addEventListener('click', () => {
        AudioFX.unlock();
        this.advanceAfterClear();
      });

      if (ui.btnClearShop) {
        ui.btnClearShop.addEventListener('click', () => {
          AudioFX.unlock();
          if (!this._resultReady || ui.btnClearShop.disabled) return;
          this.openShop();
        });
      }

      if (ui.btnClearStages) {
        ui.btnClearStages.addEventListener('click', () => {
          AudioFX.unlock();
          AudioFX.play('select');
          this.stageSelectReturnMode = 'clear';
          this.setMode('stageSelect');
        });
      }

      ui.btnGameoverRetry.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.play('select');
        this.currentStageIndex = 0;
        this.setMode('title');
      });

      if (ui.btnShopNext) {
        ui.btnShopNext.addEventListener('click', () => {
          AudioFX.unlock();
          this.leaveShop();
        });
      }
      if (ui.btnShopYes) {
        ui.btnShopYes.addEventListener('click', () => {
          AudioFX.unlock();
          this.confirmShopPurchase();
        });
      }
      if (ui.btnShopNo) {
        ui.btnShopNo.addEventListener('click', () => {
          AudioFX.unlock();
          this.closeShopConfirm();
        });
      }
      document.querySelectorAll('.shop-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          AudioFX.unlock();
          const tab = btn.getAttribute('data-shop-tab');
          if (tab) this.setShopTab(tab);
        });
      });
      if (ui.shopSlots) {
        ui.shopSlots.querySelectorAll('.shop-slot').forEach((btn) => {
          btn.addEventListener('click', () => {
            AudioFX.unlock();
            const idx = Number(btn.getAttribute('data-slot'));
            if (!Number.isNaN(idx)) {
              this._shopCursor = idx;
              this.buyShopSlot(idx);
            }
          });
        });
      }

      if (ui.btnEndingTitle) {
        ui.btnEndingTitle.addEventListener('click', () => {
          AudioFX.unlock();
          AudioFX.play('select');
          this.setMode('title');
        });
      }

      if (ui.btnDebugJanken) {
        ui.btnDebugJanken.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(0, false);
          }
          this._miniGameCallback = (result) => this.finishMiniGameBattle(result);
          this.startJankenMiniGame();
        });
      }

      if (ui.btnDebugQuickdraw) {
        ui.btnDebugQuickdraw.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(1, false);
          }
          this._miniGameCallback = (result) => this.finishMiniGameBattle(result);
          this.startQuickDrawMiniGame();
        });
      }

      if (ui.btnDebugShell) {
        ui.btnDebugShell.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(2, false);
          }
          this._miniGameCallback = (result) => this.finishMiniGameBattle(result);
          this.startShellGameMiniGame();
        });
      }

      if (ui.btnDebugWhack) {
        ui.btnDebugWhack.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(3, false);
          }
          this._miniGameCallback = (result) => this.finishMiniGameBattle(result);
          this.startWhackMiniGame();
        });
      }

      if (ui.btnDebugSpot) {
        ui.btnDebugSpot.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(4, false);
          }
          this._miniGameCallback = (result) => this.finishMiniGameBattle(result);
          this.startSpotFakeMiniGame();
        });
      }

      if (ui.btnDebugFlash) {
        ui.btnDebugFlash.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(5, false);
          }
          this._miniGameCallback = (result) => this.finishMiniGameBattle(result);
          this.startFlashMemoryMiniGame();
        });
      }

      if (ui.btnDebugCompare) {
        ui.btnDebugCompare.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(6, false);
          }
          this._miniGameCallback = (result) => this.finishMiniGameBattle(result);
          this.startCompareMiniGame();
        });
      }

      if (ui.btnDebugMash) {
        ui.btnDebugMash.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(7, false);
          }
          this._miniGameCallback = (result) => this.finishMiniGameBattle(result);
          this.startMashMiniGame();
        });
      }

      if (ui.btnDebugRush) {
        ui.btnDebugRush.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(9, false);
          }
          this._miniGameCallback = (result) => this.finishMiniGameBattle(result);
          this.startStage10Rush((result) => this.finishMiniGameBattle(result));
        });
      }

      if (ui.btnDebugStory) {
        ui.btnDebugStory.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          const stId = this.stage ? this.stage.id : 1;
          this.playStoryScene(stId, 'intro', () => {
            this.playStoryScene(stId, 'outro', () => {
              this.setMode('playing');
            });
          });
        });
      }

      if (ui.overlayStory) {
        ui.overlayStory.addEventListener('click', () => {
          if (this.mode === 'story') {
            AudioFX.unlock();
            this.finishStoryScene();
          }
        });
      }

      if (ui.btnMashPush) {
        ui.btnMashPush.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          AudioFX.unlock();
          this.tapMashPush();
        });
      }

      if (ui.btnCompareStart) {
        ui.btnCompareStart.addEventListener('click', () => {
          AudioFX.unlock();
          this.beginCompareGame();
        });
      }

      if (ui.compareBtns && ui.compareBtns.length > 0) {
        ui.compareBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            AudioFX.unlock();
            this.answerCompare(btn.dataset.ans);
          });
        });
      }

      if (ui.btnFlashStart) {
        ui.btnFlashStart.addEventListener('click', () => {
          AudioFX.unlock();
          this.beginFlashMemory();
        });
      }

      if (ui.flashBtns && ui.flashBtns.length > 0) {
        ui.flashBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            AudioFX.unlock();
            this.pressFlashSymbol(Number(btn.dataset.sym));
          });
        });
      }

      if (ui.btnSpotStart) {
        ui.btnSpotStart.addEventListener('click', () => {
          AudioFX.unlock();
          this.beginSpotFakeGame();
        });
      }

      if (ui.spotItems && ui.spotItems.length > 0) {
        ui.spotItems.forEach((btn, idx) => {
          btn.addEventListener('click', () => {
            AudioFX.unlock();
            this.pickSpotFakeItem(idx);
          });
        });
      }

      if (ui.btnWhackStart) {
        ui.btnWhackStart.addEventListener('click', () => {
          AudioFX.unlock();
          this.beginWhackGame();
        });
      }

      if (ui.whackHoles && ui.whackHoles.length > 0) {
        ui.whackHoles.forEach((btn, idx) => {
          btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            AudioFX.unlock();
            this.tapWhackHole(idx);
          });
        });
      }

      if (ui.btnShellStart) {
        ui.btnShellStart.addEventListener('click', () => {
          AudioFX.unlock();
          this.beginShellShuffle();
        });
      }

      if (ui.shellCups && ui.shellCups.length === 3) {
        ui.shellCups.forEach((el, cupId) => {
          if (!el) return;
          el.addEventListener('click', () => {
            AudioFX.unlock();
            this.pickShellCup(cupId);
          });
        });
      }

      if (ui.btnQdStart) {
        ui.btnQdStart.addEventListener('click', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          this.beginQuickDrawDuel();
        });
      }

      if (ui.qdStage) {
        ui.qdStage.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          AudioFX.unlock();
          this.triggerQuickDrawStrike();
        });
      }

      if (ui.btnDebugCutin) {
        ui.btnDebugCutin.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(this.currentStageIndex, false);
          }
          this.startQuizBattle();
        });
      }

      if (ui.btnDebugQuiz) {
        ui.btnDebugQuiz.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          if (this.mode === 'title' || this.mode === 'charSelect' || this.mode === 'stageSelect') {
            this.loadStage(this.currentStageIndex, false);
          }
          this.enterQuizBattle();
        });
      }

      if (ui.btnDebugEnding) {
        ui.btnDebugEnding.addEventListener('click', () => {
          AudioFX.unlock();
          this.toggleDebug();
          this.showEnding();
        });
      }

      if (ui.overlayCutin) {
        ui.overlayCutin.addEventListener('click', () => {
          if (this.mode === 'cutin') {
            AudioFX.unlock();
            this.advanceCutinDialogue();
          }
        });
      }

      if (ui.jankenButtons && ui.jankenButtons.length > 0) {
        ui.jankenButtons.forEach((btn) => {
          btn.addEventListener('click', () => {
            if (this.mode !== 'minigame') return;
            AudioFX.unlock();
            const hand = Number(btn.dataset.hand);
            this.playJankenHand(hand);
          });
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
        AudioFX.play('cursor');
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

    /* =====================================================================
       オープニング紙芝居ストーリー演出（3枚の1枚絵＋GBA風ウィンドウ）
       ===================================================================== */
    stopOpeningTyping() {
      if (this._openingTypeTimer) {
        clearInterval(this._openingTypeTimer);
        this._openingTypeTimer = null;
      }
      this._openingTyping = false;
    },

    startOpeningStory() {
      this.stopOpeningTyping();
      if (this._openingFadeTimer) {
        clearTimeout(this._openingFadeTimer);
        this._openingFadeTimer = null;
      }
      if (ui.overlayOpening) ui.overlayOpening.classList.remove('is-fading');
      this._openingSlides = [
        {
          img: null,
          isTvIntro: true,
          speaker: 'TV',
          text: '―― ブツッ…！ 緊急ニュースが飛び込んできました！',
        },
        {
          img: 'assets/background/Opening_0.jpeg',
          speaker: 'アナウンサー',
          text: '大変です！\n謎のガスで世界中の動物が狂暴化！\n街はすでに大混乱です！',
        },
        {
          img: null,
          speaker: '配達員',
          text: '緊急便でーす！至急あけてください！',
          chime: true,
        },
        {
          img: 'assets/background/Opening_1.jpeg',
          speaker: '天響＆壱織',
          text: 'なんだろう、ボロボロの封筒…\nあ、パパからだ！',
        },
        {
          img: 'assets/background/Opening_1.jpeg',
          speaker: '天響＆壱織',
          text: '裏に「大至急！外に出るな…\nいや、やっぱり来てくれ！」って書いてある…',
        },
        {
          img: 'assets/background/Opening_2.jpeg',
          speaker: 'パパの手紙',
          text: '悪の科学者ビール&ゲーツが\n動物たちを狂暴化する薬をバラまいてしまった…！',
        },
        {
          img: 'assets/background/opening4.jpeg',
          speaker: 'パパの手紙',
          text: 'パパはキャンプにある地下研究所にいるが\n動物たちが入口を塞いでしまって外に出られない。',
        },
        {
          img: 'assets/background/Opening5.jpeg',
          speaker: 'パパの手紙',
          text: 'ガレージの2階に中和マシンがあるから\n取りに来て動物たちに使って正気を取り戻してやってくれ！\n※道中の動物たちは気絶させるだけにすること',
        },
        {
          img: 'assets/background/Opening_3.jpeg',
          speaker: '天響＆壱織',
          text: 'パパが危ない…！\n動物たちを助けるためにも、\n2人で行くしかない！',
        },
      ];
      this._openingIndex = 0;
      this._openingAfterCb = null;
      this.setMode('opening');
      this.renderOpeningSlide();
    },

    startEndingStory(onAfter) {
      this.stopOpeningTyping();
      if (this._openingFadeTimer) {
        clearTimeout(this._openingFadeTimer);
        this._openingFadeTimer = null;
      }
      if (ui.overlayOpening) ui.overlayOpening.classList.remove('is-fading');
      this._openingSlides = [
        {
          img: 'assets/background/Last_stage_2.jpeg',
          speaker: 'ビール＆ゲーツ',
          text: 'ぐぬぬ…！や、やられた…！\nもう悪さはしないから許してくれ〜！',
        },
        {
          img: 'assets/background/start_machine.jpeg',
          speaker: '天響＆壱織',
          text: 'よし！これで2人はおとなしくなったぞ！\n中和マシンのスイッチ、ON！',
        },
        {
          img: 'assets/background/start_machine.jpeg',
          speaker: 'パパ',
          text: 'おおっ！中和ガスが空いっぱいに広がっていくぞ！\nみんな、よくがんばってくれたな！',
        },
        {
          img: 'assets/background/game_clear.jpeg',
          speaker: '天響＆壱織',
          text: 'やったー！動物たちもみんな元に戻ったよ！\nこうして街と森に、やさしい平和が戻りました！',
        },
      ];
      this._openingIndex = 0;
      this._openingAfterCb = typeof onAfter === 'function' ? onAfter : () => this.showEnding();
      this.setMode('opening');
      this.renderOpeningSlide();
    },

    renderOpeningSlide() {
      this.stopOpeningTyping();
      if (this._openingImgSwapTimer) {
        clearTimeout(this._openingImgSwapTimer);
        this._openingImgSwapTimer = null;
      }
      const slide = this._openingSlides && this._openingSlides[this._openingIndex];
      if (!slide) {
        this.finishOpeningStory();
        return;
      }
      if (ui.openingTv) {
        if (slide.isTvIntro) {
          ui.openingTv.classList.remove('hidden', 'is-fade-out');
          // アニメーション再再生
          const beam = ui.openingTv.querySelector('.opening-tv-beam');
          const badge = ui.openingTv.querySelector('.opening-tv-badge');
          if (beam) { beam.style.animation = 'none'; void beam.offsetWidth; beam.style.animation = ''; }
          if (badge) { badge.style.animation = 'none'; void badge.offsetWidth; badge.style.animation = ''; }
          // テレビ電源ON風SE＋緊急ニュースチャイム
          AudioFX.tone(180, 920, 0.22, 'sine', 0.08, 0);
          AudioFX.tone(880, 880, 0.14, 'square', 0.06, 0.45);
          AudioFX.tone(1174.7, 1174.7, 0.22, 'square', 0.07, 0.62);
        } else {
          ui.openingTv.classList.add('is-fade-out');
          setTimeout(() => {
            if (ui.openingTv && (!this._openingSlides || !this._openingSlides[this._openingIndex] || !this._openingSlides[this._openingIndex].isTvIntro)) {
              ui.openingTv.classList.add('hidden');
            }
          }, 340);
        }
      }
      if (ui.openingImg) {
        if (slide.img) {
          const curSrc = ui.openingImg.getAttribute('src');
          const isHidden = ui.openingImg.classList.contains('hidden');
          if (isHidden) {
            ui.openingImg.src = slide.img;
            ui.openingImg.classList.add('is-fade-out');
            ui.openingImg.classList.remove('hidden');
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                if (ui.openingImg) ui.openingImg.classList.remove('is-fade-out');
              });
            });
          } else if (curSrc !== slide.img) {
            // 画像切り替え時にフェードアウト → 差し替え → フェードイン
            ui.openingImg.classList.add('is-fade-out');
            this._openingImgSwapTimer = setTimeout(() => {
              this._openingImgSwapTimer = null;
              if (!ui.openingImg) return;
              ui.openingImg.src = slide.img;
              requestAnimationFrame(() => {
                if (ui.openingImg) ui.openingImg.classList.remove('is-fade-out');
              });
            }, 320);
          } else {
            ui.openingImg.classList.remove('is-fade-out');
          }
        } else {
          ui.openingImg.classList.add('is-fade-out');
          this._openingImgSwapTimer = setTimeout(() => {
            this._openingImgSwapTimer = null;
            if (ui.openingImg) ui.openingImg.classList.add('hidden');
          }, 320);
        }
      }
      if (ui.openingSpeaker) ui.openingSpeaker.textContent = slide.speaker || '';
      if (slide.chime) {
        // チャイム風「ピンポーン」（2音SE）
        AudioFX.tone(659.25, 659.25, 0.28, 'sine', 0.12, 0);
        AudioFX.tone(523.25, 523.25, 0.45, 'sine', 0.12, 0.28);
      }

      const fullText = slide.text || '';
      this._openingFullText = fullText;
      this._openingCharIdx = 0;
      this._openingTyping = fullText.length > 0;
      if (!ui.openingText) return;
      ui.openingText.textContent = '';

      this._openingTypeTimer = setInterval(() => {
        if (this.mode !== 'opening') {
          this.stopOpeningTyping();
          return;
        }
        this._openingCharIdx += 1;
        const ch = fullText[this._openingCharIdx - 1];
        ui.openingText.textContent = fullText.slice(0, this._openingCharIdx);
        if (ch && !/[\s　\n、。！？・&]/.test(ch)) {
          const pitch = 520 + (ch.charCodeAt(0) % 6) * 24;
          AudioFX.tone(pitch, pitch - 50, 0.025, 'triangle', 0.022);
        }
        if (this._openingCharIdx >= fullText.length) {
          this.stopOpeningTyping();
        }
      }, 38);
    },

    advanceOpeningStory() {
      if (this._openingTyping) {
        this.stopOpeningTyping();
        if (ui.openingText) ui.openingText.textContent = this._openingFullText || '';
        return;
      }
      this._openingIndex += 1;
      if (!this._openingSlides || this._openingIndex >= this._openingSlides.length) {
        this.finishOpeningStory();
      } else {
        AudioFX.play('cursor');
        this.renderOpeningSlide();
      }
    },

    finishOpeningStory() {
      this.stopOpeningTyping();
      if (this._openingFadeTimer) return;
      const afterCb = this._openingAfterCb;
      this._openingAfterCb = null;
      if (ui.overlayOpening) ui.overlayOpening.classList.add('is-fading');
      this._openingFadeTimer = setTimeout(() => {
        this._openingFadeTimer = null;
        if (ui.overlayOpening) ui.overlayOpening.classList.remove('is-fading');
        if (typeof afterCb === 'function') {
          afterCb();
        } else {
          this.setMode('charSelect');
        }
      }, 380);
    },

    createDefaultUpgrades() {
      return {
        maxHpBonus: 0,
        transformLv: 0,
        transformBonusSec: 0,
        transformDamageBonus: 0,
        weapons: {
          stick:     { lv: 0, damageLv: 0, pierceLv: 0 },
          colorbat:  { lv: 0, damageLv: 0, pierceLv: 0 },
          ribbon:    { lv: 0, damageLv: 0, pierceLv: 0 },
          harisen:   { lv: 0, damageLv: 0, pierceLv: 0 },
          slingshot: { lv: 0, damageLv: 0, pierceLv: 0 },
        },
      };
    },

    getMaxHp() {
      const bonus = this.upgrades ? (this.upgrades.maxHpBonus || 0) : 0;
      return CONFIG.PHYSICS.MAX_HP + bonus;
    },

    getTransformDuration() {
      const bonus = this.upgrades ? (this.upgrades.transformBonusSec || 0) : 0;
      return CONFIG.PHYSICS.STAR_INVINCIBLE_TIME + bonus;
    },

    getTransformDamageBonus() {
      return this.upgrades ? (this.upgrades.transformDamageBonus || 0) : 0;
    },

    getWeaponUpgrades(weaponId) {
      if (!this.upgrades) this.upgrades = this.createDefaultUpgrades();
      if (!this.upgrades.weapons[weaponId]) {
        this.upgrades.weapons[weaponId] = { lv: 0, damageLv: 0, pierceLv: 0 };
      }
      return this.upgrades.weapons[weaponId];
    },

    getWeaponDamage(wDef) {
      if (!wDef) return 1;
      const upg = this.getWeaponUpgrades(wDef.id);
      return wDef.damage + (upg.damageLv || 0);
    },

    clearedArenas: {},
    defeatedMidBosses: {},

    startNewGame(stageIndex = 0, skipStory = false) {
      AudioFX.play('start');
      this.lives = CONFIG.PHYSICS.INITIAL_LIVES;
      this.score = 0;
      this.walletCoins = 0;
      this.upgrades = this.createDefaultUpgrades();
      this.clearedArenas = {};
      this.defeatedMidBosses = {};
      this.currentStageIndex = stageIndex;
      this.loadStage(stageIndex, true);
      if (skipStory) {
        this.startStageCountdown();
      } else {
        this.playStoryScene(this.stage.id, 'intro', () => {
          this.startStageCountdown();
        });
      }
    },

    /* =====================================================================
       全10ステージ 入場・退場ストーリー演出（プレイキャラ歩行シーン）
       ===================================================================== */
    getStorySceneInfo(stageId, phase) {
      const table = {
        1:  { intro: 'パパの地下研究所を目指してしゅっぱつだ', outro: 'バス停でバスを待っている…' },
        2:  { intro: 'バス停で到着したバスに乗りこむ！',       outro: '駅前のバス停でバスを降りた！' },
        3:  { intro: '電車乗り場で電車に乗りこむ！',           outro: '目的地に着いて電車を降りた！' },
        4:  { intro: '駅から広い草原へ飛び出す！',             outro: '夕暮れの街が見えてきた！' },
        5:  { intro: 'にぎやかな街の中に入っていく…',         outro: '街を抜けて深い森へ向かう！' },
        6:  { intro: '木漏れ日の森の中に入っていく…',         outro: '森を抜けて川辺へ出た！' },
        7:  { intro: 'きらめく川辺を歩いていく…',             outro: '霧の立ちこめる山奥へ入っていく…' },
        8:  { intro: 'けわしい山奥へ進んでいく！',             outro: 'ついに山のふもとに到着した！' },
        9:  { intro: '星空を見上げながら山を登っていく！',     outro: 'ついに山の山頂に到着した！' },
        10: { intro: '不思議な光あふれる山に着いた…！',       outro: '光に包まれてエンディングへ…！' },
      };
      const row = table[stageId] || table[1];
      return { caption: phase === 'outro' ? row.outro : row.intro };
    },

    playStoryScene(stageId, phase, onComplete) {
      if (this._storyRaf) { cancelAnimationFrame(this._storyRaf); this._storyRaf = null; }
      if (this._storyTimer) { clearTimeout(this._storyTimer); this._storyTimer = null; }
      const info = this.getStorySceneInfo(stageId, phase);
      this._story = {
        stageId,
        phase,
        startAt: performance.now(),
        dur: 2800,
        alertPlayed: false,
        onComplete: typeof onComplete === 'function' ? onComplete : null,
      };
      if (ui.storyBadge) ui.storyBadge.textContent = `ステージ${stageId}`;
      if (ui.storyCaption) ui.storyCaption.textContent = info.caption;
      this.setMode('story');

      const loopStory = (now) => {
        if (this.mode !== 'story' || !this._story) return;
        const p = Math.min(1, (now - this._story.startAt) / this._story.dur);
        this.renderStoryScene(this._story.stageId, this._story.phase, p);
        if (p < 1) {
          this._storyRaf = requestAnimationFrame(loopStory);
        } else {
          this._storyTimer = setTimeout(() => {
            this.finishStoryScene();
          }, 180);
        }
      };
      this._storyRaf = requestAnimationFrame(loopStory);
    },

    finishStoryScene() {
      if (this._storyRaf) { cancelAnimationFrame(this._storyRaf); this._storyRaf = null; }
      if (this._storyTimer) { clearTimeout(this._storyTimer); this._storyTimer = null; }
      const cb = this._story && this._story.onComplete;
      this._story = null;
      if (cb) cb();
    },

    renderStoryScene(stageId, phase, p) {
      const cv = ui.storyCanvas;
      if (!cv) return;
      const sc = cv.getContext('2d');
      const W = cv.width;
      const H = cv.height;
      sc.imageSmoothingEnabled = false;
      sc.clearRect(0, 0, W, H);

      // 背景：ステージ専用のストーリー背景があれば優先使用
      let customBgKey = null;
      if (stageId === 1 && phase === 'intro' && Assets.has('storyHome')) customBgKey = 'storyHome';
      else if (((stageId === 1 && phase === 'outro') || stageId === 2) && Assets.has('storyBusStation')) customBgKey = 'storyBusStation';
      else if (stageId === 3 && Assets.has('storyStation')) customBgKey = 'storyStation';

      const farKey = `stage${stageId}Far`;
      if (customBgKey) {
        sc.imageSmoothingEnabled = true;
        sc.drawImage(Assets.images[customBgKey], 0, 0, W, H);
        sc.imageSmoothingEnabled = false;
      } else if (Assets.has(farKey)) {
        sc.drawImage(Assets.images[farKey], 0, 0, W, H);
        sc.fillStyle = phase === 'outro' ? 'rgba(18, 12, 32, 0.22)' : 'rgba(8, 12, 24, 0.14)';
        sc.fillRect(0, 0, W, H);
      } else {
        const sky = sc.createLinearGradient(0, 0, 0, H);
        if (stageId <= 2) { sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#e0f2fe'); }
        else if (stageId <= 5) { sky.addColorStop(0, '#4f46e5'); sky.addColorStop(0.6, '#fb923c'); sky.addColorStop(1, '#fde68a'); }
        else if (stageId === 6) { sky.addColorStop(0, '#064e3b'); sky.addColorStop(1, '#34d399'); }
        else if (stageId === 7) { sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#bae6fd'); }
        else if (stageId <= 9) { sky.addColorStop(0, '#0f172a'); sky.addColorStop(1, '#3b2d54'); }
        else { sky.addColorStop(0, '#1e1b4b'); sky.addColorStop(0.55, '#6d28d9'); sky.addColorStop(1, '#fde68a'); }
        sc.fillStyle = sky;
        sc.fillRect(0, 0, W, H);
      }

      const groundY = customBgKey ? 222 : 212;
      // 地面レイヤー（専用背景を使うときは背景の地面を活かす）
      if (!customBgKey) {
        const groundCol = stageId === 4 ? '#2e7d32'
          : stageId === 6 ? '#1b4332'
          : stageId === 7 ? '#2c7a7b'
          : stageId >= 8 ? '#334155'
          : '#64748b';
        const groundTop = stageId === 4 || stageId === 6 ? '#4ade80'
          : stageId === 7 ? '#38bdf8'
          : stageId >= 8 ? '#64748b'
          : '#cbd5e1';
        sc.fillStyle = groundCol;
        sc.fillRect(0, groundY, W, H - groundY);
        sc.fillStyle = groundTop;
        sc.fillRect(0, groundY, W, 5);
      }

      // ステージごとの固有セットピース（背景・車両・門・木々・山・結晶など）
      let charX = 80 + p * 300;
      let charY = groundY;
      let walking = true;
      let charVisible = true;

      if (stageId === 1 && phase === 'intro') {
        // 家の門から出る
        if (customBgKey !== 'storyHome') {
          sc.fillStyle = '#fef3c7'; sc.fillRect(28, 118, 96, 94);
          sc.fillStyle = '#7c2d12'; sc.beginPath(); sc.moveTo(16, 120); sc.lineTo(76, 78); sc.lineTo(136, 120); sc.closePath(); sc.fill();
          sc.fillStyle = '#fbbf24'; sc.fillRect(46, 146, 22, 22);
          sc.fillStyle = '#5c391a'; sc.fillRect(124, 152, 10, 60);
          sc.fillStyle = '#8b5a32'; sc.fillRect(126, 154, 6, 58);
          const gateOpen = Math.min(1, p * 3.0);
          sc.fillStyle = '#92400e'; sc.fillRect(134, 158, Math.round(34 * (1 - gateOpen * 0.7)), 54);
          charX = 112 + p * 230;
        } else {
          charX = 165 + p * 195;
          charY = 250;
          // 1.5〜2.0秒付近で動物の影が右端を横切り、頭上に「！」警告が出る演出
          if (p >= 0.52 && p <= 0.74) {
            if (this._story && !this._story.alertPlayed) {
              this._story.alertPlayed = true;
              AudioFX.tone(880, 1175, 0.08, 'square', 0.07);
            }
            const tShadow = (p - 0.52) / 0.22;
            const sx = W + 24 - tShadow * 190;
            sc.save();
            sc.fillStyle = 'rgba(15, 23, 42, 0.62)';
            sc.beginPath();
            sc.ellipse(sx, charY - 12, 16, 10, 0, 0, Math.PI * 2);
            sc.fill();
            sc.beginPath();
            sc.ellipse(sx - 12, charY - 18, 7, 7, 0, 0, Math.PI * 2);
            sc.fill();
            sc.restore();

            // キャラ頭上の「！」警告アイコン
            const alertY = charY - 64 - Math.sin(tShadow * Math.PI) * 6;
            sc.save();
            sc.fillStyle = '#fef08a';
            sc.strokeStyle = '#7f1d1d';
            sc.lineWidth = 2.5;
            sc.beginPath();
            sc.arc(charX, alertY, 10, 0, Math.PI * 2);
            sc.fill();
            sc.stroke();
            sc.fillStyle = '#b91c1c';
            sc.font = 'bold 14px Impact, sans-serif';
            sc.textAlign = 'center';
            sc.textBaseline = 'middle';
            sc.fillText('!', charX, alertY + 1);
            sc.restore();
          }
        }
      } else if ((stageId === 1 && phase === 'outro') || (stageId === 2 && phase === 'intro') || (stageId === 2 && phase === 'outro')) {
        // バス停 & 到着したバス
        if (customBgKey !== 'storyBusStation') {
          sc.fillStyle = '#475569'; sc.fillRect(306, 146, 4, 66);
          sc.fillStyle = '#2563eb'; sc.beginPath(); sc.arc(308, 140, 14, 0, Math.PI * 2); sc.fill();
          sc.fillStyle = '#fff'; sc.fillRect(298, 136, 20, 7);
        }
        if (stageId === 1) {
          // バス停で待つ
          charX = Math.min(268, 110 + p * 260);
          walking = charX < 266;
        } else if (phase === 'intro') {
          // 左から右向きにバス登場 → 中央で停止 → キャラ乗車(消失) → 右へ出発
          const busStopX = Assets.has('storyBus') ? 96 : 160;
          const busY = Assets.has('storyBus') ? 124 : 140;
          let busX;
          if (p < 0.34) {
            const t = p / 0.34;
            const easeOut = 1 - Math.pow(1 - t, 2);
            busX = -290 + easeOut * (busStopX + 290);
          } else if (p < 0.64) {
            busX = busStopX;
          } else {
            const t = (p - 0.64) / 0.36;
            const easeIn = t * t;
            busX = busStopX + easeIn * 440;
          }
          this._drawStoryBus(sc, Math.round(busX), busY);
          if (p < 0.34) {
            charX = 248;
            walking = false;
          } else if (p < 0.56) {
            const t = (p - 0.34) / 0.22;
            charX = 248 - t * 28;
            walking = true;
          } else {
            charVisible = false;
          }
        } else {
          // バスを降りる
          const busX = Assets.has('storyBus') ? 76 : 118;
          const busY = Assets.has('storyBus') ? 124 : 140;
          this._drawStoryBus(sc, busX, busY);
          charX = 215 + Math.max(0, p - 0.18) * 205;
          walking = p > 0.18;
        }
      } else if (stageId === 3) {
        // 電車乗り場 & 電車
        if (customBgKey !== 'storyStation') {
          sc.fillStyle = '#facc15'; sc.fillRect(0, groundY + 2, W, 3);
        }
        const trainY = Assets.has('storyTrain') ? 106 : 124;
        if (phase === 'intro') {
          // 中央にキャラ待機 → 左から電車到着 → 中央で停止 → キャラ乗車(消失) → 右へ出発
          const trainStopX = Assets.has('storyTrain') ? 80 : 120;
          let trainX;
          if (p < 0.34) {
            const t = p / 0.34;
            const easeOut = 1 - Math.pow(1 - t, 2);
            trainX = -340 + easeOut * (trainStopX + 340);
          } else if (p < 0.64) {
            trainX = trainStopX;
          } else {
            const t = (p - 0.64) / 0.36;
            const easeIn = t * t;
            trainX = trainStopX + easeIn * 760;
          }
          this._drawStoryTrain(sc, Math.round(trainX), trainY);
          if (p < 0.34) {
            charX = 248;
            walking = false;
          } else if (p < 0.56) {
            const t = (p - 0.34) / 0.22;
            charX = 248 - t * 24;
            walking = true;
          } else {
            charVisible = false;
          }
        } else {
          this._drawStoryTrain(sc, Assets.has('storyTrain') ? 26 : 56, trainY);
          charX = 175 + Math.max(0, p - 0.2) * 220;
          walking = p > 0.2;
        }
      } else if (stageId === 6 || (stageId === 5 && phase === 'outro')) {
        // 森の木々と木漏れ日
        for (let i = 0; i < 6; i++) {
          const tx = 40 + i * 82;
          sc.fillStyle = '#3d2410'; sc.fillRect(tx, 112, 16, 100);
          sc.fillStyle = '#14532d'; sc.beginPath(); sc.arc(tx + 8, 98, 36, 0, Math.PI * 2); sc.fill();
          sc.fillStyle = '#22c55e'; sc.beginPath(); sc.arc(tx + 2, 92, 24, 0, Math.PI * 2); sc.fill();
        }
        sc.fillStyle = 'rgba(254, 240, 138, 0.14)';
        for (let k = 0; k < 3; k++) {
          sc.beginPath(); sc.moveTo(90 + k * 140, 0); sc.lineTo(135 + k * 140, 0); sc.lineTo(75 + k * 140, groundY); sc.lineTo(35 + k * 140, groundY); sc.closePath(); sc.fill();
        }
      } else if (stageId === 7 && phase === 'intro') {
        // きらめく川辺
        sc.fillStyle = '#0284c7'; sc.fillRect(0, groundY + 12, W, H - groundY - 12);
        sc.fillStyle = 'rgba(224, 242, 254, 0.65)';
        for (let k = 0; k < 8; k++) {
          const wx = ((k * 70 + p * 80) % (W + 40)) - 20;
          sc.fillRect(wx, groundY + 20 + (k % 3) * 10, 28, 3);
        }
      } else if (stageId === 9) {
        // 山を登る / 山頂
        if (phase === 'intro') {
          sc.fillStyle = '#334155';
          sc.beginPath(); sc.moveTo(0, H); sc.lineTo(0, 224); sc.lineTo(W, 132); sc.lineTo(W, H); sc.closePath(); sc.fill();
          sc.fillStyle = '#64748b';
          sc.beginPath(); sc.moveTo(0, 224); sc.lineTo(W, 132); sc.lineTo(W, 138); sc.lineTo(0, 230); sc.closePath(); sc.fill();
          charX = 80 + p * 280;
          charY = 224 - ((charX / W) * 92);
        } else {
          sc.fillStyle = '#fde68a'; sc.beginPath(); sc.arc(380, 74, 26, 0, Math.PI * 2); sc.fill();
          charX = Math.min(260, 120 + p * 220);
          walking = charX < 258;
        }
      } else if (stageId === 10) {
        // 不思議な山 / エンディングへ続く光の門
        for (let k = 0; k < 14; k++) {
          const sx = (k * 39 + p * 40) % W;
          const sy = (k * 27 + p * 90) % (groundY - 10);
          sc.fillStyle = k % 2 === 0 ? '#fef08a' : '#7dd3fc';
          sc.fillRect(Math.round(sx), Math.round(sy), 3, 3);
        }
        const gx = phase === 'outro' ? 370 : 320;
        const glow = sc.createRadialGradient(gx, 168, 6, gx, 168, 72);
        glow.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
        glow.addColorStop(0.5, 'rgba(125, 211, 252, 0.45)');
        glow.addColorStop(1, 'rgba(125, 211, 252, 0)');
        sc.fillStyle = glow;
        sc.fillRect(gx - 72, 96, 144, 144);
      }

      // 主人公スプライト歩行描画
      if (charVisible) {
        drawCharacterSprite(sc, this.selectedChar, {
          x: Math.round(charX),
          y: Math.round(charY),
          facing: 1,
          grounded: true,
          vx: walking ? 110 : 0,
          vy: 0,
          animTime: p * 3.8,
          scale: 1.25,
          time: p * 4,
        });
      }

      // 最初・最後のやわらかいフェード
      const fade = p < 0.14 ? (1 - p / 0.14) : (p > 0.86 ? (p - 0.86) / 0.14 : 0);
      if (fade > 0) {
        sc.fillStyle = `rgba(0, 0, 0, ${fade.toFixed(2)})`;
        sc.fillRect(0, 0, W, H);
      }
    },

    _drawStoryBus(sc, x, y) {
      if (Assets.has('storyBus')) {
        const img = Assets.images.storyBus;
        const dw = 280;
        const dh = Math.round(dw * (img.height / img.width));
        sc.save();
        sc.imageSmoothingEnabled = true;
        sc.drawImage(img, x, y, dw, dh);
        sc.restore();
        return;
      }
      sc.fillStyle = '#1e293b'; sc.fillRect(x - 2, y - 2, 164, 62);
      sc.fillStyle = '#fef3c7'; sc.fillRect(x, y, 160, 58);
      sc.fillStyle = '#2563eb'; sc.fillRect(x, y + 32, 160, 14);
      sc.fillStyle = '#38bdf8';
      for (let i = 0; i < 4; i++) sc.fillRect(x + 12 + i * 32, y + 8, 24, 18);
      sc.fillStyle = '#0f172a';
      sc.beginPath(); sc.arc(x + 34, y + 60, 12, 0, Math.PI * 2); sc.arc(x + 126, y + 60, 12, 0, Math.PI * 2); sc.fill();
      sc.fillStyle = '#94a3b8';
      sc.beginPath(); sc.arc(x + 34, y + 60, 6, 0, Math.PI * 2); sc.arc(x + 126, y + 60, 6, 0, Math.PI * 2); sc.fill();
    },

    _drawStoryTrain(sc, x, y) {
      if (Assets.has('storyTrain')) {
        const img = Assets.images.storyTrain;
        const dw = 320;
        const dh = Math.round(dw * (img.height / img.width));
        sc.save();
        sc.imageSmoothingEnabled = true;
        // 左端の切断面を隠すため、反転した車両を連結して2両編成で見せる
        sc.save();
        sc.translate(x + 4, y);
        sc.scale(-1, 1);
        sc.drawImage(img, 0, 0, dw, dh);
        sc.restore();
        sc.drawImage(img, x, y, dw, dh);
        sc.restore();
        return;
      }
      sc.fillStyle = '#0f172a'; sc.fillRect(x - 2, y - 2, 244, 78);
      sc.fillStyle = '#e2e8f0'; sc.fillRect(x, y, 240, 74);
      sc.fillStyle = '#16a34a'; sc.fillRect(x, y + 40, 240, 12);
      sc.fillStyle = '#bae6fd';
      for (let i = 0; i < 5; i++) sc.fillRect(x + 14 + i * 44, y + 10, 32, 22);
      sc.fillStyle = '#1e293b'; sc.fillRect(x + 102, y + 20, 26, 54);
      sc.fillStyle = '#64748b'; sc.fillRect(x + 105, y + 24, 9, 26); sc.fillRect(x + 116, y + 24, 9, 26);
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

    cancelResultSequence() {
      if (this._resultRaf) {
        cancelAnimationFrame(this._resultRaf);
        this._resultRaf = null;
      }
      if (this._resultTimer) {
        clearTimeout(this._resultTimer);
        this._resultTimer = null;
      }
    },

    formatStageTime(sec) {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      const ds = Math.floor((sec % 1) * 10);
      return `${m}:${String(s).padStart(2, '0')}.${ds}`;
    },

    calcStageRank(timeSec, stageScore, defeated, damage) {
      let pts = 0;
      pts += timeSec <= 35 ? 30 : timeSec <= 55 ? 24 : timeSec <= 80 ? 18 : timeSec <= 110 ? 12 : 6;
      pts += stageScore >= 3000 ? 30 : stageScore >= 2200 ? 24 : stageScore >= 1500 ? 18 : stageScore >= 800 ? 12 : 6;
      pts += defeated >= 8 ? 20 : defeated >= 5 ? 15 : defeated >= 3 ? 10 : 5;
      pts += damage === 0 ? 25 : damage === 1 ? 18 : damage === 2 ? 12 : damage === 3 ? 6 : 0;
      if (pts >= 90) return 'S';
      if (pts >= 74) return 'A';
      if (pts >= 58) return 'B';
      if (pts >= 42) return 'C';
      return 'D';
    },

    startClearResultSequence() {
      this.cancelResultSequence();
      const targetTime = this.stageTime || 0;
      const targetScore = Math.max(0, this.score - (this.stageStartScore || 0));
      const targetDefeated = this.stageDefeated || 0;
      const targetDamage = this.stageDamage || 0;
      const rank = this.calcStageRank(targetTime, targetScore, targetDefeated, targetDamage);

      ui.resTime.textContent = '0:00.0';
      ui.resScore.textContent = '0';
      ui.resDefeated.textContent = '0';
      ui.resDamage.textContent = '0';
      this._resultReady = false;
      ui.btnClearNext.disabled = true;
      if (ui.btnClearShop) {
        ui.btnClearShop.disabled = true;
        ui.btnClearShop.classList.toggle('hidden', this.currentStageIndex >= STAGES.length - 1);
      }
      ui.resRankBadge.className = 'result-rank-badge hidden';
      ui.resRankLetter.textContent = rank;

      const rows = [
        { row: ui.resRowTime,     el: ui.resTime,     target: targetTime,     dur: 620, fmt: (v) => this.formatStageTime(v) },
        { row: ui.resRowScore,    el: ui.resScore,    target: targetScore,    dur: 650, fmt: (v) => `${Math.round(v)}` },
        { row: ui.resRowDefeated, el: ui.resDefeated, target: targetDefeated, dur: 480, fmt: (v) => `${Math.round(v)}` },
        { row: ui.resRowDamage,   el: ui.resDamage,   target: targetDamage,   dur: 420, fmt: (v) => `${Math.round(v)}` },
      ];
      for (const r of rows) r.row.classList.remove('is-active', 'is-done');

      let idx = 0;
      const runNext = () => {
        if (this.mode !== 'clear') return;
        if (idx >= rows.length) {
          this._resultTimer = setTimeout(() => {
            if (this.mode !== 'clear') return;
            ui.resRankBadge.className = `result-rank-badge rank-${rank} is-show`;
            AudioFX.play(rank === 'S' ? 'oneup' : 'clear');
            this._resultTimer = setTimeout(() => {
              if (this.mode !== 'clear') return;
              this._resultReady = true;
              ui.btnClearNext.disabled = false;
              if (ui.btnClearShop) ui.btnClearShop.disabled = false;
              ui.btnClearNext.focus();
            }, 480);
          }, 260);
          return;
        }
        const item = rows[idx];
        item.row.classList.add('is-active');
        const start = performance.now();
        let lastTick = 0;
        const tick = (now) => {
          if (this.mode !== 'clear') return;
          const t = Math.min(1, (now - start) / item.dur);
          const eased = 1 - Math.pow(1 - t, 2);
          item.el.textContent = item.fmt(item.target * eased);
          if (item.target > 0 && now - lastTick > 55) {
            lastTick = now;
            AudioFX.tone(720 + idx * 90 + t * 240, 620, 0.025, 'triangle', 0.02);
          }
          if (t < 1) {
            this._resultRaf = requestAnimationFrame(tick);
          } else {
            item.el.textContent = item.fmt(item.target);
            item.row.classList.remove('is-active');
            item.row.classList.add('is-done');
            idx += 1;
            this._resultTimer = setTimeout(runNext, 160);
          }
        };
        this._resultRaf = requestAnimationFrame(tick);
      };
      this._resultTimer = setTimeout(runNext, 240);
    },

    advanceAfterClear() {
      // 全項目カウントアップと総合判定表示が完了するまで進まない
      if (!this._resultReady || (ui.btnClearNext && ui.btnClearNext.disabled)) return;
      if (this.currentStageIndex < STAGES.length - 1) {
        this.currentStageIndex += 1;
        this.loadStage(this.currentStageIndex, false);
        this.playStoryScene(this.stage.id, 'intro', () => {
          this.startStageCountdown();
        });
      } else {
        this.showEnding();
      }
    },

    /* =====================================================================
       ステージクリア後 ショップ画面（state: 'shop'）
       ===================================================================== */
    openShop() {
      if (!this.upgrades) this.upgrades = this.createDefaultUpgrades();
      this._shopTab = 'basic';
      this._shopCursor = 0;
      this.closeShopConfirm(true);
      AudioFX.play('select');
      this.setMode('shop');
      this.renderShop();
      this.setShopMessage('どれにする？ えらんでね！', '');
    },

    leaveShop() {
      if (this.mode !== 'shop') return;
      this.closeShopConfirm(true);
      if (this._shopMsgTimer) {
        clearTimeout(this._shopMsgTimer);
        this._shopMsgTimer = null;
      }
      AudioFX.play('select');
      if (this.currentStageIndex < STAGES.length - 1) {
        this.currentStageIndex += 1;
        this.loadStage(this.currentStageIndex, false);
        this.playStoryScene(this.stage.id, 'intro', () => {
          this.startStageCountdown();
        });
      } else {
        this.showEnding();
      }
    },

    setShopTab(tab) {
      if (this._shopTab === tab) return;
      this._shopTab = tab;
      this._shopCursor = 0;
      AudioFX.play('select');
      this.renderShop();
    },

    setShopMessage(text, kind = '') {
      if (!ui.shopMessage) return;
      ui.shopMessage.textContent = text;
      ui.shopMessage.className = 'shop-message' + (kind ? ` is-${kind}` : '');
    },

    getShopWeaponSvg(weaponId) {
      const r = ITEM_SPRITES.weapon[weaponId];
      if (r) {
        return `<svg viewBox="${r.x} ${r.y} ${r.w} ${r.h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><image href="assets/item/wepon.png" width="${ITEM_SPRITES.weaponSheetW}" height="${ITEM_SPRITES.weaponSheetH}"/></svg>`;
      }
      return '⚔';
    },

    buildShopItemsForTab() {
      const p = this.player;
      const upg = this.upgrades || (this.upgrades = this.createDefaultUpgrades());
      const maxHp = this.getMaxHp();
      const charWeapons = (CONFIG.CHARACTERS[this.selectedChar] || CONFIG.CHARACTERS.boy).weapons;
      const coins = this.walletCoins || 0;

      // 枠1: リボン / 木の枝 (Lv1:50 / Lv2:100 / LvMAX:150 すべて攻撃+1)
      const w0 = charWeapons[0];
      const w0u = this.getWeaponUpgrades(w0.id);
      const w0Lv = w0u.lv || 0;
      const w0Max = w0Lv >= 3;
      const w0Prices = [50, 100, 150];

      // 枠2: ハリセン / カラーバット (Lv1:50 / Lv2:100 / LvMAX:150 すべて攻撃+1)
      const w1 = charWeapons[1];
      const w1u = this.getWeaponUpgrades(w1.id);
      const w1Lv = w1u.lv || 0;
      const w1Max = w1Lv >= 3;
      const w1Prices = [50, 100, 150];

      // 枠3: パチンコ (Lv1:100 攻撃+1 / Lv2:200 攻撃+1 / LvMAX:300 貫通)
      const w2 = charWeapons[2];
      const w2u = this.getWeaponUpgrades(w2.id);
      const w2Lv = w2u.lv || 0;
      const w2Max = w2Lv >= 3;
      const w2Prices = [100, 200, 300];
      const w2NextLabel = w2Lv === 2 ? '貫通' : '攻撃+1';

      // 枠4: 変身強化 (Lv1:200 / Lv2:300 / LvMAX:400 すべて+5秒と攻撃+1)
      const trLv = upg.transformLv || 0;
      const trMax = trLv >= 3;
      const trPrices = [200, 300, 400];
      const trNextLabel = '+5秒&攻+1';

      // 枠5: HP1回復 (消費 / 20コイン)
      const hpFull = p.hp >= maxHp;

      return [
        {
          id: `upg_${w0.id}`,
          svg: this.getShopWeaponSvg(w0.id),
          name: w0.name,
          lv: w0Lv,
          lvText: w0Max ? 'LvMAX' : `Lv${w0Lv}`,
          sub: w0Max ? 'さいきょう！' : '攻撃+1',
          price: w0Max ? null : w0Prices[w0Lv],
          max: w0Max,
          disabled: w0Max || coins < w0Prices[w0Lv],
          reason: w0Max ? 'MAXです！' : 'コインがたりません',
          buy: () => {
            w0u.lv = w0Lv + 1;
            w0u.damageLv = (w0u.damageLv || 0) + 1;
            return `${w0.name} Lv${w0u.lv === 3 ? 'MAX' : w0u.lv}！ 攻撃+1`;
          },
        },
        {
          id: `upg_${w1.id}`,
          svg: this.getShopWeaponSvg(w1.id),
          name: w1.name,
          lv: w1Lv,
          lvText: w1Max ? 'LvMAX' : `Lv${w1Lv}`,
          sub: w1Max ? 'さいきょう！' : '攻撃+1',
          price: w1Max ? null : w1Prices[w1Lv],
          max: w1Max,
          disabled: w1Max || coins < w1Prices[w1Lv],
          reason: w1Max ? 'MAXです！' : 'コインがたりません',
          buy: () => {
            w1u.lv = w1Lv + 1;
            w1u.damageLv = (w1u.damageLv || 0) + 1;
            return `${w1.name} Lv${w1u.lv === 3 ? 'MAX' : w1u.lv}！ 攻撃+1`;
          },
        },
        {
          id: `upg_${w2.id}`,
          svg: this.getShopWeaponSvg(w2.id),
          name: w2.name,
          lv: w2Lv,
          lvText: w2Max ? 'LvMAX' : `Lv${w2Lv}`,
          sub: w2Max ? '貫通OK!' : w2NextLabel,
          price: w2Max ? null : w2Prices[w2Lv],
          max: w2Max,
          disabled: w2Max || coins < w2Prices[w2Lv],
          reason: w2Max ? 'MAXです！' : 'コインがたりません',
          buy: () => {
            w2u.lv = w2Lv + 1;
            if (w2u.lv >= 3) {
              w2u.pierceLv = 2;
              return `${w2.name} LvMAX！ 貫通できるようになった！`;
            }
            w2u.damageLv = (w2u.damageLv || 0) + 1;
            return `${w2.name} Lv${w2u.lv}！ 攻撃+1`;
          },
        },
        {
          id: 'upg_transform',
          icon: '⭐',
          name: '変身強化',
          lv: trLv,
          lvText: trMax ? 'LvMAX' : `Lv${trLv}`,
          sub: trMax ? `${this.getTransformDuration()}秒!` : trNextLabel,
          price: trMax ? null : trPrices[trLv],
          max: trMax,
          disabled: trMax || coins < trPrices[trLv],
          reason: trMax ? 'MAXです！' : 'コインがたりません',
          buy: () => {
            upg.transformLv = trLv + 1;
            upg.transformBonusSec = (upg.transformBonusSec || 0) + 5;
            upg.transformDamageBonus = (upg.transformDamageBonus || 0) + 1;
            return `変身強化 Lv${upg.transformLv === 3 ? 'MAX' : upg.transformLv}！ +5秒＆攻撃+1`;
          },
        },
        {
          id: 'heal_1',
          icon: '🍙',
          name: 'HP1回復',
          lv: 0,
          lvText: '',
          sub: hpFull ? 'まんたん' : 'HP+1',
          price: 20,
          max: false,
          disabled: hpFull || coins < 20,
          reason: hpFull ? 'HPまんたん！' : 'コインがたりません',
          buy: () => {
            p.hp = Math.min(this.getMaxHp(), p.hp + 1);
            return 'HPが +1 かいふくした！';
          },
        },
      ];
    },

    renderShop() {
      if (!ui.overlayShop) return;
      const p = this.player;
      const maxHp = this.getMaxHp();
      if (ui.shopHpPill) {
        let heartsHtml = '';
        for (let i = 0; i < maxHp; i++) {
          heartsHtml += `<span class="shop-heart ${i < p.hp ? 'is-on' : 'is-off'}">♥</span>`;
        }
        ui.shopHpPill.innerHTML = `<span class="shop-hp-hearts" aria-hidden="true">${heartsHtml}</span><span>${p.hp}/${maxHp}</span>`;
      }
      if (ui.shopCoinVal) ui.shopCoinVal.textContent = String(Math.max(0, this.walletCoins || 0)).padStart(4, '0');
      document.querySelectorAll('.shop-tab').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-shop-tab') === this._shopTab);
      });

      this._shopItems = this.buildShopItemsForTab(this._shopTab);
      const slotBtns = ui.shopSlots ? Array.from(ui.shopSlots.querySelectorAll('.shop-slot')) : [];
      slotBtns.forEach((btn, i) => {
        const it = this._shopItems[i];
        if (!it) {
          btn.className = 'shop-slot is-empty';
          btn.innerHTML = '';
          return;
        }
        const cls = ['shop-slot'];
        if (i === this._shopCursor) cls.push('is-selected');
        if (it.max) cls.push('is-max');
        if (it.disabled) cls.push('is-disabled');
        btn.className = cls.join(' ');
        btn.disabled = false;
        const iconHtml = it.svg ? it.svg : it.icon;
        const priceText = it.priceLabel ? it.priceLabel : (it.max ? 'MAX' : `${it.price}`);
        const badgeHtml = it.lv > 0
          ? `<span class="shop-lv-badge${it.max ? ' is-max' : ''}">${it.lvText}</span>`
          : '';
        btn.innerHTML =
          `<div class="shop-slot-frame">` +
            badgeHtml +
            `<div class="shop-slot-icon">${iconHtml}</div>` +
            `<div class="shop-slot-name">${it.name}</div>` +
            `<div class="shop-slot-lv">${it.sub || ''}</div>` +
          `</div>` +
          `<div class="shop-slot-price">${priceText}</div>`;
      });
      if (ui.btnShopNext) {
        ui.btnShopNext.classList.toggle('is-selected', this._shopCursor === 5);
      }
    },

    shakeShopSlot(idx) {
      if (!ui.shopSlots) return;
      const el = ui.shopSlots.querySelector(`.shop-slot[data-slot="${idx}"]`);
      if (!el) return;
      el.classList.remove('is-shake');
      void el.offsetWidth;
      el.classList.add('is-shake');
      clearTimeout(el._shakeTimer);
      el._shakeTimer = setTimeout(() => {
        el.classList.remove('is-shake');
      }, 400);
    },

    buyShopSlot(idx) {
      if (idx === 5) {
        this.leaveShop();
        return;
      }
      const it = this._shopItems[idx];
      if (!it) return;
      if (it.isNav) {
        AudioFX.play('select');
        const msg = it.buy();
        if (msg) this.setShopMessage(msg, '');
        return;
      }
      if (it.disabled) {
        AudioFX.play('wrong');
        this.shakeShopSlot(idx);
        this.setShopMessage(it.reason || 'かえません', 'is-error');
        return;
      }
      this.openShopConfirm(idx);
    },

    openShopConfirm(idx) {
      const it = this._shopItems[idx];
      if (!it || !ui.shopConfirm) return;
      this._shopConfirmIdx = idx;
      this._shopConfirmChoice = 0;
      if (ui.shopConfirmText) {
        ui.shopConfirmText.innerHTML = `${it.name}（${it.price}コイン）<br>本当に買いますか？`;
      }
      ui.shopConfirm.classList.remove('hidden');
      this.updateShopConfirmSelection();
      AudioFX.play('select');
    },

    updateShopConfirmSelection() {
      if (ui.btnShopYes) ui.btnShopYes.classList.toggle('is-selected', this._shopConfirmChoice === 0);
      if (ui.btnShopNo) ui.btnShopNo.classList.toggle('is-selected', this._shopConfirmChoice === 1);
    },

    closeShopConfirm(silent = false) {
      this._shopConfirmIdx = -1;
      if (ui.shopConfirm) ui.shopConfirm.classList.add('hidden');
      if (!silent) AudioFX.play('select');
    },

    spawnShopHeartFlyer(slotIdx) {
      if (!ui.shopSlots || !ui.shopHpPill) return;
      const slotEl = ui.shopSlots.querySelector(`.shop-slot[data-slot="${slotIdx}"]`);
      if (!slotEl) return;
      const from = slotEl.getBoundingClientRect();
      const to = ui.shopHpPill.getBoundingClientRect();
      const sx = from.left + from.width / 2;
      const sy = from.top + from.height * 0.36;
      const tx = to.left + to.width * 0.42;
      const ty = to.top + to.height / 2;

      const flyer = document.createElement('div');
      flyer.className = 'shop-heart-flyer';
      flyer.textContent = '♥';
      flyer.style.left = `${sx}px`;
      flyer.style.top = `${sy}px`;
      document.body.appendChild(flyer);

      // フェーズ1: 真上にピコーンと跳ねる
      const animUp = flyer.animate([
        { transform: 'translate(-50%, -50%) scale(0.8)', opacity: 1 },
        { transform: 'translate(-50%, calc(-50% - 44px)) scale(1.25)', opacity: 1 },
      ], { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });

      animUp.onfinish = () => {
        // フェーズ2: 左上のライフ表示へ吸収
        const dx = tx - sx;
        const dy = ty - sy;
        const animFly = flyer.animate([
          { transform: 'translate(-50%, calc(-50% - 44px)) scale(1.2)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.6)`, opacity: 0.9 },
        ], { duration: 420, easing: 'cubic-bezier(0.45, 0, 0.75, 0.25)', fill: 'forwards' });
        animFly.onfinish = () => {
          flyer.remove();
          if (ui.shopHpPill) {
            ui.shopHpPill.classList.remove('is-pop');
            void ui.shopHpPill.offsetWidth;
            ui.shopHpPill.classList.add('is-pop');
            setTimeout(() => ui.shopHpPill && ui.shopHpPill.classList.remove('is-pop'), 180);
          }
        };
      };
    },

    confirmShopPurchase() {
      const idx = this._shopConfirmIdx;
      const it = this._shopItems[idx];
      this.closeShopConfirm(true);
      if (!it || it.disabled) {
        AudioFX.play('wrong');
        this.shakeShopSlot(idx);
        this.setShopMessage((it && it.reason) || 'かえません', 'is-error');
        return;
      }
      this.walletCoins = Math.max(0, (this.walletCoins || 0) - it.price);
      const msg = it.buy();
      if (it.id === 'heal_1') this.spawnShopHeartFlyer(idx);
      AudioFX.play('select');
      this.renderShop();
      this.setShopMessage(msg || 'こうにゅう した！', 'is-ok');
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

      if (this.mode === 'opening') {
        if (action === 'pause' || action === 'jump') {
          this.advanceOpeningStory();
        }
        return;
      }

      if (this.mode === 'story') {
        if (action === 'pause' || action === 'jump') {
          this.finishStoryScene();
        }
        return;
      }

      if (this.mode === 'mash') {
        if (action === 'pause' || action === 'jump' || action === 'action') {
          this.tapMashPush();
        }
        return;
      }

      if (this.mode === 'quickdraw') {
        if (action === 'pause' || action === 'jump') {
          if (this._qdState === 'intro') this.beginQuickDrawDuel();
          else this.triggerQuickDrawStrike();
        }
        return;
      }

      if (this.mode === 'cutin') {
        if (action === 'pause' || action === 'jump') {
          this.advanceCutinDialogue();
        }
        return;
      }

      if (this.mode === 'shop') {
        if (this._shopConfirmIdx >= 0) {
          if (action === 'left' || action === 'right') {
            AudioFX.play('cursor');
            this._shopConfirmChoice = this._shopConfirmChoice === 0 ? 1 : 0;
            this.updateShopConfirmSelection();
          } else if (action === 'pause' || action === 'jump') {
            if (this._shopConfirmChoice === 0) this.confirmShopPurchase();
            else this.closeShopConfirm();
          }
          return;
        }
        if (action === 'left') {
          AudioFX.play('cursor');
          this._shopCursor = (this._shopCursor + 5) % 6;
          this.renderShop();
        } else if (action === 'right') {
          AudioFX.play('cursor');
          this._shopCursor = (this._shopCursor + 1) % 6;
          this.renderShop();
        } else if (action === 'pause' || action === 'jump') {
          this.buyShopSlot(this._shopCursor);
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
          AudioFX.play('select');
          this.setMode('title');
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
      const isMinigameMode = newMode === 'minigame' || newMode === 'quickdraw' || newMode === 'shell' ||
        newMode === 'whack' || newMode === 'spot' || newMode === 'flash' ||
        newMode === 'compare' || newMode === 'mash' || newMode === 'quiz_battle';
      const isEncounterCutin = newMode === 'cutin' && !this._cutinAfterCb;
      if (newMode === 'title') {
        AudioFX.playTitleBGM();
      } else if (newMode === 'opening') {
        AudioFX.stopBGM();
      } else if (newMode === 'gameover' || newMode === 'dying') {
        AudioFX.pauseBGM();
      } else if (newMode === 'transform') {
        AudioFX.bgmWanted = true;
        AudioFX.setBGMPriorityState({ minigame: false, change: true });
      } else if (isMinigameMode || isEncounterCutin) {
        AudioFX.bgmWanted = true;
        AudioFX.bgmNormalSrc = AudioFX.bgmStageMap[this.stage ? this.stage.id : 1] || 'assets/sound/bgm/bgm_stage_1.mp3';
        AudioFX.setBGMPriorityState({ minigame: true });
      } else if (newMode === 'playing' || newMode === 'countdown' || newMode === 'story' || newMode === 'cutin') {
        AudioFX.bgmMinigameActive = false;
        AudioFX.playStageBGM(this.stage ? this.stage.id : 1);
      } else if (newMode === 'clear' || newMode === 'shop' || newMode === 'ending') {
        AudioFX.setBGMPriorityState({ minigame: false });
        if (newMode === 'ending') this.endingStartTime = this.time;
      }
      ui.body.classList.toggle('state-title', newMode === 'title');
      ui.body.classList.toggle('state-charselect', newMode === 'charSelect');
      ui.body.classList.toggle('state-stageselect', newMode === 'stageSelect');
      ui.body.classList.toggle('state-cutin', newMode === 'cutin');
      ui.body.classList.toggle('state-quiz-battle', newMode === 'quiz_battle' || newMode === 'mash');
      ui.body.classList.toggle('state-ending', newMode === 'ending');
      ui.body.classList.toggle('state-shop', newMode === 'shop');
      ui.overlayTitle.classList.toggle('hidden', newMode !== 'title');
      if (newMode === 'title') {
        // タイトル表示のたびに背景フェードイン＋ロゴ落下バウンドを再生
        ui.overlayTitle.classList.remove('is-entering');
        void ui.overlayTitle.offsetWidth;
        ui.overlayTitle.classList.add('is-entering');
      }
      ui.overlayCharSelect.classList.toggle('hidden', newMode !== 'charSelect');
      ui.overlayStageSelect.classList.toggle('hidden', newMode !== 'stageSelect');
      if (ui.overlayCountdown) ui.overlayCountdown.classList.toggle('hidden', newMode !== 'countdown');
      if (ui.overlayTransform) ui.overlayTransform.classList.toggle('hidden', newMode !== 'transform');
      if (ui.overlayEnding) ui.overlayEnding.classList.toggle('hidden', newMode !== 'ending');
      if (ui.overlayStory) ui.overlayStory.classList.toggle('hidden', newMode !== 'story');
      if (ui.overlayOpening) ui.overlayOpening.classList.toggle('hidden', newMode !== 'opening');
      if (ui.overlayCutin) ui.overlayCutin.classList.toggle('hidden', newMode !== 'cutin');
      if (ui.overlayJanken) ui.overlayJanken.classList.toggle('hidden', newMode !== 'minigame');
      if (ui.overlayQuickdraw) ui.overlayQuickdraw.classList.toggle('hidden', newMode !== 'quickdraw');
      if (ui.overlayShell) ui.overlayShell.classList.toggle('hidden', newMode !== 'shell');
      if (ui.overlayWhack) ui.overlayWhack.classList.toggle('hidden', newMode !== 'whack');
      if (ui.overlaySpot) ui.overlaySpot.classList.toggle('hidden', newMode !== 'spot');
      if (ui.overlayFlash) ui.overlayFlash.classList.toggle('hidden', newMode !== 'flash');
      if (ui.overlayCompare) ui.overlayCompare.classList.toggle('hidden', newMode !== 'compare');
      ui.overlayQuiz.classList.toggle('hidden', newMode !== 'quiz_battle' && newMode !== 'mash');
      if (ui.quizUiWrap) ui.quizUiWrap.classList.toggle('hidden', newMode === 'mash');
      if (ui.mashPanel) ui.mashPanel.classList.toggle('hidden', newMode !== 'mash');
      ui.overlayPause.classList.toggle('hidden', newMode !== 'paused');
      ui.overlayClear.classList.toggle('hidden', newMode !== 'clear');
      if (ui.overlayShop) ui.overlayShop.classList.toggle('hidden', newMode !== 'shop');
      if (newMode !== 'clear') this.cancelResultSequence();
      ui.overlayGameover.classList.toggle('hidden', newMode !== 'gameover');
      ui.btnPause.classList.toggle('hidden', newMode !== 'playing' && newMode !== 'paused');
      ui.btnSound.textContent = AudioFX.enabled ? '音 ON' : '音 OFF';
      if (ui.sliderBgm) ui.sliderBgm.value = String(AudioFX.bgmVolumePct);
      if (ui.valBgm) ui.valBgm.textContent = String(AudioFX.bgmVolumePct);
      if (ui.sliderSe) ui.sliderSe.value = String(AudioFX.seVolumePct);
      if (ui.valSe) ui.valSe.textContent = String(AudioFX.seVolumePct);

      if (newMode === 'charSelect') {
        this.updateCharSelectUI();
      } else if (newMode === 'stageSelect') {
        this._refreshStageSelectHighlight();
      } else if (newMode === 'paused') {
        ui.pauseStageLabel.textContent = `STAGE ${this.stage.id}: ${this.stage.name}`;
      } else if (newMode === 'clear') {
        const isFinal = this.currentStageIndex === STAGES.length - 1;
        ui.clearKicker.textContent = isFinal ? 'ALL STAGES CLEAR!' : `STAGE ${this.stage.id} CLEAR!`;
        ui.clearTitle.textContent = isFinal ? '全ステージ制覇！' : `ステージ${this.stage.id} リザルト`;
        ui.btnClearNext.textContent = isFinal ? 'はじめから' : 'OK';
        ui.clearSummary.textContent = `${CONFIG.CHARACTERS[this.selectedChar].name} | コイン ${this.collectedCoins}/${this.stage.coins.length} | 合計スコア ${this.score}`;
        this.startClearResultSequence();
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
      this.transformAnimTimer = 0;
      if (this.autoClearTimerId) { clearTimeout(this.autoClearTimerId); this.autoClearTimerId = null; }
      if (ui.overlayAutoClear) ui.overlayAutoClear.classList.add('hidden');
      AudioFX.stopSpeech();
      this.stage = buildStageInstance(stageIndex);
      // 一度クリアしたWave・撃破した中ボスは死亡・リスタート後も再発生させない
      if (!this.clearedArenas) this.clearedArenas = {};
      if (!this.defeatedMidBosses) this.defeatedMidBosses = {};
      const clearedMap = this.clearedArenas[this.stage.id];
      if (clearedMap && this.stage.arenas) {
        this.stage.arenas.forEach((ar, idx) => {
          const key = ar.label || String(idx);
          if (clearedMap[key]) {
            ar.cleared = true;
            ar.active = false;
          }
        });
      }
      if (this.defeatedMidBosses[this.stage.id] && this.stage.enemies) {
        for (const e of this.stage.enemies) {
          if (e.boss) {
            e.alive = false;
            e.hidden = true;
          }
        }
      }
      this.collectedCoins = 0;
      this.stageTime = 0;
      this.stageStartScore = this.score;
      this.stageDefeated = 0;
      this.stageDamage = 0;
      this.comboCount = 0;
      this.comboTimer = 0;
      this.comboPopAnim = 0;
      this.projectiles = [];
      this.dashAfterimages = [];
      this.particles = [];
      this.debris = [];
      this.popups = [];
      this.hudFlyers = [];
      this.hitstopTimer = 0;
      this.shakeTimer = 0;

      const prevWeapon = this.player ? this.player.weaponIndex : 0;
      const curMaxHp = this.getMaxHp();
      const carriedHp = (!resetWeapon && this.player && typeof this.player.hp === 'number')
        ? Math.max(1, Math.min(curMaxHp, this.player.hp))
        : Math.min(curMaxHp, CONFIG.PHYSICS.INITIAL_HP);
      const startGroundY = this.findGroundYAt(this.stage.spawn.x + 7, this.stage.spawn.y + 24);
      this.player = {
        charId: this.selectedChar,
        weaponIndex: resetWeapon ? 0 : prevWeapon,
        x: this.stage.spawn.x,
        y: startGroundY - 24,
        w: 14,
        h: 24,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: true,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        attackTimer: 0,
        attackCooldown: 0,
        dashTimer: 0,
        dashDir: 1,
        dashAfterimageCd: 0,
        activeMeleeWeapon: null,
        meleeHitSet: new Set(),
        invincibleTimer: 0,
        starTimer: 0,
        isTransformed: false,
        hp: carriedHp,
        maxHp: curMaxHp,
        animTime: 0,
        wasGrounded: true,
      };
      this.camera.x = 0;
      this.camera.y = 0;
      this.activeArena = null;
      this.goArrowTimer = 0;
      this.damagePopups = [];
      this.enemyProjectiles = [];
    },

    findGroundYAt(x, refY = 224) {
      let bestY = null;
      let bestDist = Infinity;
      for (const s of this.stage.solids) {
        if (x >= s.x && x <= s.x + s.w && (s.kind === 'ground' || s.kind === 'brick')) {
          const d = Math.abs(s.y - refY);
          if (d < bestDist) {
            bestDist = d;
            bestY = s.y;
          }
        }
      }
      return bestY !== null ? bestY : refY;
    },

    respawnAtCheckpointOrStart() {
      const p = this.player;
      const cp = this.stage.checkpoint;
      const rx = cp && cp.reached ? cp.x : this.stage.spawn.x;
      const refY = cp && cp.reached ? cp.y + 54 : this.stage.spawn.y + p.h;
      const ry = this.findGroundYAt(rx + p.w / 2, refY) - p.h;
      p.x = rx;
      p.y = ry;
      p.vx = 0;
      p.vy = 0;
      p.facing = 1;
      p.grounded = true;
      p.wasGrounded = true;
      p.weaponIndex = 0;
      p.activeMeleeWeapon = null;
      p.attackTimer = 0;
      p.hp = Math.min(this.getMaxHp(), CONFIG.PHYSICS.INITIAL_HP);
      p.maxHp = this.getMaxHp();
      p.invincibleTimer = 0.65; // 復活後の短い点滅猶予（ダメージモーションは出さない）
      p.starTimer = 0;
      p.isTransformed = false;
      p.dashTimer = 0;
      this.dashAfterimages = [];
      this.projectiles = [];
      if (this.activeArena) {
        this.activeArena.active = false;
        this.activeArena.waveIndex = -1;
        this.activeArena = null;
      }
      this.camera.x = Math.max(0, Math.min(this.stage.width - CONFIG.VIRTUAL_WIDTH, rx - CONFIG.VIRTUAL_WIDTH / 2));
    },

    getCurrentWeapon() {
      const charDef = CONFIG.CHARACTERS[this.player.charId];
      return charDef.weapons[this.player.weaponIndex] || charDef.weapons[0];
    },

    spawnBlockDebris(cx, cy, kind = 'brick', count = 6) {
      if (!this.debris) this.debris = [];
      const isWood = kind === 'wood';
      const isStone = kind === 'stone';
      for (let i = 0; i < count; i++) {
        const side = (i % 2 === 0 ? -1 : 1);
        const spread = 0.55 + Math.random() * 0.9;
        const speedX = side * (48 + Math.random() * 92) * spread;
        const speedY = -(145 + Math.random() * 145);
        this.debris.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 12,
          vx: speedX,
          vy: speedY,
          w: isWood ? (6 + Math.floor(Math.random() * 5)) : (5 + Math.floor(Math.random() * 4)),
          h: isWood ? (4 + Math.floor(Math.random() * 4)) : (5 + Math.floor(Math.random() * 3)),
          rot: Math.random() * Math.PI * 2,
          vrot: side * (6 + Math.random() * 9),
          color: isStone ? (i % 2 === 0 ? '#94a3b8' : '#64748b')
            : isWood ? (i % 2 === 0 ? '#a46b39' : '#7c4a21')
            : (i % 2 === 0 ? '#c86f3f' : '#9e4c28'),
          hi: isStone ? '#cbd5e1' : (isWood ? '#d9a066' : '#eab084'),
          border: isWood ? '#3b210e' : '#3b1c0e',
          life: 0.95 + Math.random() * 0.4,
          maxLife: 1.35,
        });
      }
      // 粉じんパーティクルも一緒に拡散
      this.spawnParticles(cx, cy, isWood ? '#e6ccb2' : '#f4d3b0', count + 4, 130);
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

    triggerHudPop(el) {
      if (!el) return;
      el.classList.remove('hud-pop');
      void el.offsetWidth;
      el.classList.add('hud-pop');
    },

    spawnHudFlyer(worldX, worldY, kind) {
      if (!this.hudFlyers) this.hudFlyers = [];
      const sx = worldX - this.camera.x;
      const sy = worldY - this.camera.y;
      const targets = {
        coin:       { x: 118, y: 16, el: ui.hudCoins },
        heal:       { x: 34,  y: 16, el: ui.hudHp },
        oneup:      { x: 82,  y: 16, el: ui.hudLives },
        weaponA:    { x: 38,  y: 38, el: ui.hudWeapon },
        weaponB:    { x: 38,  y: 38, el: ui.hudWeapon },
        invincible: { x: 34,  y: 16, el: ui.hudHp },
      };
      const t = targets[kind] || targets.coin;
      this.hudFlyers.push({
        kind,
        startX: sx,
        startY: sy,
        apexX: sx,
        apexY: sy - 28,
        x: sx,
        y: sy,
        targetX: t.x,
        targetY: t.y,
        el: t.el,
        age: 0,
        popDur: 0.24,
        flyDur: 0.36,
        dur: 0.60,
        scale: 1,
      });
    },

    updateHudFlyers(dt) {
      if (!this.hudFlyers || this.hudFlyers.length === 0) return;
      for (let i = this.hudFlyers.length - 1; i >= 0; i--) {
        const f = this.hudFlyers[i];
        f.age += dt;
        if (f.age <= f.popDur) {
          // 1段階目：真上にピコーン！と勢いよく上がる
          const t = Math.min(1, f.age / f.popDur);
          const easeOut = 1 - Math.pow(1 - t, 3);
          f.x = f.startX;
          f.y = f.startY + (f.apexY - f.startY) * easeOut;
          f.scale = 1.0 + Math.sin(t * Math.PI * 0.5) * 0.28;
        } else {
          // 2段階目：頂点から左上HUDへ一気に吸収される
          const t = Math.min(1, (f.age - f.popDur) / f.flyDur);
          const easeIn = t * t * t;
          const u = 1 - easeIn;
          const ctrlX = (f.apexX + f.targetX) * 0.5;
          const ctrlY = Math.min(f.apexY, f.targetY) - 18;
          f.x = u * u * f.apexX + 2 * u * easeIn * ctrlX + easeIn * easeIn * f.targetX;
          f.y = u * u * f.apexY + 2 * u * easeIn * ctrlY + easeIn * easeIn * f.targetY;
          f.scale = 1.28 - easeIn * 0.60;
          if (t >= 1) {
            this.triggerHudPop(f.el);
            this.hudFlyers.splice(i, 1);
          }
        }
      }
    },

    drawWeaponIconOnCanvas(targetCtx, weaponId, x, y, scale = 1) {
      const wr = ITEM_SPRITES.weapon[weaponId];
      if (wr && Assets.has('itemWeapon')) {
        const size = 20 * scale;
        const aspect = wr.w / wr.h;
        const dw = aspect >= 1 ? size : size * aspect;
        const dh = aspect >= 1 ? size / aspect : size;
        targetCtx.save();
        targetCtx.imageSmoothingEnabled = false;
        targetCtx.drawImage(Assets.images.itemWeapon, wr.x, wr.y, wr.w, wr.h, x - dw / 2, y - dh / 2, dw, dh);
        targetCtx.restore();
        return;
      }
      targetCtx.save();
      targetCtx.translate(x, y);
      targetCtx.scale(scale, scale);
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      if (weaponId === 'colorbat') {
        // カラーバット（赤×黄の光沢＋黒グリップ）
        targetCtx.strokeStyle = '#0f172a';
        targetCtx.lineWidth = 4.2;
        targetCtx.beginPath(); targetCtx.moveTo(-7, 7); targetCtx.lineTo(-2, 2); targetCtx.stroke();
        targetCtx.strokeStyle = '#7f1d1d';
        targetCtx.lineWidth = 7.0;
        targetCtx.beginPath(); targetCtx.moveTo(-3, 3); targetCtx.lineTo(7, -7); targetCtx.stroke();
        targetCtx.strokeStyle = '#ef4444';
        targetCtx.lineWidth = 4.8;
        targetCtx.beginPath(); targetCtx.moveTo(-3, 3); targetCtx.lineTo(7, -7); targetCtx.stroke();
        targetCtx.strokeStyle = '#fde047';
        targetCtx.lineWidth = 5.0;
        targetCtx.lineCap = 'butt';
        targetCtx.beginPath(); targetCtx.moveTo(1, -1); targetCtx.lineTo(3.2, -3.2); targetCtx.stroke();
        targetCtx.strokeStyle = 'rgba(255,255,255,0.75)';
        targetCtx.lineWidth = 1.2;
        targetCtx.lineCap = 'round';
        targetCtx.beginPath(); targetCtx.moveTo(-1.5, 0.5); targetCtx.lineTo(5.8, -6.8); targetCtx.stroke();
      } else if (weaponId === 'harisen') {
        // ハリセン（蛇腹紙扇＋赤い先端＋黄色ハンドル）
        targetCtx.fillStyle = '#f8fafc';
        targetCtx.strokeStyle = '#3b2416';
        targetCtx.lineWidth = 1.7;
        targetCtx.beginPath();
        targetCtx.moveTo(-6, 6); targetCtx.lineTo(0, -8); targetCtx.lineTo(8, 0); targetCtx.closePath();
        targetCtx.fill();
        targetCtx.stroke();
        targetCtx.fillStyle = '#ef4444';
        targetCtx.beginPath();
        targetCtx.moveTo(-1, -6.2); targetCtx.lineTo(6.8, 1.5); targetCtx.lineTo(8.3, 0); targetCtx.lineTo(0, -8.2); targetCtx.closePath();
        targetCtx.fill();
        targetCtx.strokeStyle = '#94a3b8';
        targetCtx.lineWidth = 1;
        targetCtx.beginPath();
        targetCtx.moveTo(-4.5, 4.5); targetCtx.lineTo(2.8, -3);
        targetCtx.moveTo(-4.5, 4.5); targetCtx.lineTo(5.2, -1.2);
        targetCtx.stroke();
        targetCtx.strokeStyle = '#fde047';
        targetCtx.lineWidth = 3.6;
        targetCtx.beginPath(); targetCtx.moveTo(-7.5, 7.5); targetCtx.lineTo(-4.2, 4.2); targetCtx.stroke();
      } else if (weaponId === 'slingshot') {
        // パチンコ（Y字フレーム＋黄色ゴム＋鉄球）
        targetCtx.strokeStyle = '#3d2410';
        targetCtx.lineWidth = 4.4;
        targetCtx.beginPath();
        targetCtx.moveTo(0, 7.5); targetCtx.lineTo(0, 1); targetCtx.lineTo(-5, -6);
        targetCtx.moveTo(0, 1); targetCtx.lineTo(5, -6);
        targetCtx.stroke();
        targetCtx.strokeStyle = '#b07440';
        targetCtx.lineWidth = 2.4;
        targetCtx.stroke();
        targetCtx.strokeStyle = '#facc15';
        targetCtx.lineWidth = 1.8;
        targetCtx.beginPath();
        targetCtx.moveTo(-4.6, -5.2); targetCtx.lineTo(0, -1.5); targetCtx.lineTo(4.6, -5.2);
        targetCtx.stroke();
        targetCtx.fillStyle = '#cbd5e1';
        targetCtx.strokeStyle = '#0f172a';
        targetCtx.lineWidth = 1.1;
        targetCtx.beginPath(); targetCtx.arc(0, -1.5, 2.6, 0, Math.PI * 2); targetCtx.fill(); targetCtx.stroke();
      }
      targetCtx.restore();
    },

    renderHudFlyers() {
      if (!this.hudFlyers || this.hudFlyers.length === 0) return;
      for (const f of this.hudFlyers) {
        const scale = f.scale || 1;
        const x = Math.round(f.x);
        const y = Math.round(f.y);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        if (f.kind === 'coin') {
          // 枠付き・内側が凹んだゴールドコイン
          ctx.fillStyle = '#5e3308';
          ctx.beginPath(); ctx.ellipse(0, 0, 5.8, 6.6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.ellipse(0, 0, 4.7, 5.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#92400e';
          ctx.beginPath(); ctx.ellipse(0, 0, 3.3, 4.0, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#eab308';
          ctx.beginPath(); ctx.ellipse(0.35, 0.4, 2.8, 3.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(-0.5, -2.2, 1.2, 4.2);
        } else if (f.kind === 'heal') {
          ctx.beginPath();
          ctx.moveTo(0, 5.5);
          ctx.bezierCurveTo(-1, 4.2, -6.5, 1, -6.5, -2.2);
          ctx.bezierCurveTo(-6.5, -5, -3.5, -6, -1.2, -4.3);
          ctx.bezierCurveTo(-0.4, -3.8, 0, -3, 0, -2.6);
          ctx.bezierCurveTo(0, -3, 0.4, -3.8, 1.2, -4.3);
          ctx.bezierCurveTo(3.5, -6, 6.5, -5, 6.5, -2.2);
          ctx.bezierCurveTo(6.5, 1, 1, 4.2, 0, 5.5);
          ctx.closePath();
          ctx.strokeStyle = '#4c0519'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#fb7185'; ctx.fill();
        } else if (f.kind === 'oneup') {
          ctx.fillStyle = '#052e16'; ctx.fillRect(-7, -6, 14, 12);
          ctx.fillStyle = '#4ade80'; ctx.fillRect(-6, -5, 12, 10);
          ctx.fillStyle = '#052e16'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center';
          ctx.fillText('1U', 0, 2.5); ctx.textAlign = 'left';
        } else if (f.kind === 'invincible') {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          for (let k = 0; k < 5; k++) {
            const ang = -Math.PI / 2 + (k * Math.PI * 2) / 5;
            const px = Math.cos(ang) * 7; const py = Math.sin(ang) * 7;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            const ang2 = ang + Math.PI / 5;
            ctx.lineTo(Math.cos(ang2) * 3, Math.sin(ang2) * 3);
          }
          ctx.closePath(); ctx.fill();
        } else {
          const charDef = CONFIG.CHARACTERS[this.player.charId];
          const wObj = charDef.weapons[f.kind === 'weaponA' ? 1 : 2];
          this.drawWeaponIconOnCanvas(ctx, wObj ? wObj.id : 'slingshot', 0, 0, 0.95);
        }
        ctx.restore();
      }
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

      // 吸収エフェクトはプレイ中・変身中・ヒットストップ中問わず常に更新
      this.updateHudFlyers(dt);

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
          this.transformAnimTimer += dt;
          for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.life -= dt;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            if (pt.life <= 0) this.particles.splice(i, 1);
          }
          if (this.transformAnimTimer >= this.transformAnimDuration) {
            this.transformAnimTimer = 0;
            this.player.starTimer = this.getTransformDuration();
            this.player.isTransformed = true;
            this.setMode('playing');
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
          x: cv.width / 2, y: cv.height - 6, facing: 1, grounded: true,
          vx: this.selectedChar === charId ? 80 : 0,
          animTime: this.time * 1.1, scale: 1.65, time: this.time,
        });
      };
      drawOne(ui.previewBoy, 'boy');
      drawOne(ui.previewGirl, 'girl');
    },

    step(dt) {
      Input.update();
      this.time += dt;
      this.stageTime = (this.stageTime || 0) + dt;

      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.goArrowTimer > 0) this.goArrowTimer = Math.max(0, this.goArrowTimer - dt);
      if (this.comboTimer > 0) {
        this.comboTimer = Math.max(0, this.comboTimer - dt);
        if (this.comboTimer <= 0) this.comboCount = 0;
      }
      if (this.comboPopAnim > 0) this.comboPopAnim = Math.max(0, this.comboPopAnim - dt * 4.5);

      const p = this.player;
      const isTransformActive = Boolean(p.isTransformed && p.starTimer > 0) || this.mode === 'transform';
      const camL = this.camera ? this.camera.x : 0;
      const camR = camL + CONFIG.VIRTUAL_WIDTH;
      const midBossMargin = AudioFX.bgmBattleActive ? 100 : 20;
      const midBossNear = Boolean(
        this.stage && this.stage.enemies &&
        this.stage.enemies.some((e) =>
          e.boss && e.alive && !e.hidden &&
          e.x + e.w >= camL - midBossMargin &&
          e.x <= camR + midBossMargin
        )
      );
      AudioFX.setBGMPriorityState({ battle: midBossNear, change: isTransformActive });
      AudioFX.updateInvincibleBGM(dt, p.starTimer > 0);
      AudioFX.syncBGMForState(p.starTimer > 0, dt);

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
          this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, p.charId === 'boy' ? '#ffe066' : '#60a5fa', 10, 75);
        }
      }

      const moveDir = (Input.down('right') ? 1 : 0) - (Input.down('left') ? 1 : 0);
      if (moveDir !== 0) p.facing = moveDir;

      if (Input.pressed('action') && p.attackCooldown <= 0) this.fireWeapon();

      // 変身中の残像ダッシュ更新（壱織）
      if (!this.dashAfterimages) this.dashAfterimages = [];
      for (let i = this.dashAfterimages.length - 1; i >= 0; i--) {
        this.dashAfterimages[i].life -= dt;
        if (this.dashAfterimages[i].life <= 0) this.dashAfterimages.splice(i, 1);
      }

      if (p.dashTimer > 0) {
        p.dashTimer = Math.max(0, p.dashTimer - dt);
        p.vx = p.dashDir * 310;
        p.vy = Math.min(p.vy, 0);
        p.dashAfterimageCd = (p.dashAfterimageCd || 0) - dt;
        if (p.dashAfterimageCd <= 0) {
          p.dashAfterimageCd = 0.032;
          this.dashAfterimages.push({
            x: p.x + p.w / 2,
            y: p.y + p.h,
            facing: p.dashDir,
            grounded: p.grounded,
            life: 0.26,
            maxLife: 0.26,
          });
        }
      } else {
        const speedMult = p.starTimer > 0 ? 1.18 : 1.0;
        const isDashHeld = Input.down('action');
        const targetSpeed = moveDir * ((isDashHeld || (p.attackTimer > 0 && p.activeMeleeWeapon)) ? P.DASH_SPEED : P.MOVE_SPEED) * speedMult;
        if (isDashHeld && p.grounded && moveDir !== 0 && Math.random() < 0.25) {
          this.spawnParticles(p.x + p.w / 2 - moveDir * 6, p.y + p.h - 2, '#e2e8f0', 1, 24);
        }
        const accel = p.grounded
          ? (moveDir !== 0 ? P.GROUND_ACCEL : P.GROUND_DECEL)
          : (moveDir !== 0 ? P.AIR_ACCEL : P.AIR_DECEL);

        if (p.vx < targetSpeed) p.vx = Math.min(targetSpeed, p.vx + accel * dt);
        else if (p.vx > targetSpeed) p.vx = Math.max(targetSpeed, p.vx - accel * dt);
      }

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
      // 空中ブロック（横からの衝突解決：足元が上面付近にある場合はスムーズに乗れるよう通す）
      for (const bl of this.stage.blocks) {
        if (bl.broken) continue;
        if (p.y + p.h > bl.y + 8 && this.aabb(p.x, p.y, p.w, p.h, bl.x, bl.y, bl.w, bl.h)) {
          if (p.vx > 0) p.x = bl.x - p.w;
          else if (p.vx < 0) p.x = bl.x + bl.w;
          p.vx = 0;
        }
      }

      p.wasGrounded = p.grounded;
      const prevTop = p.y;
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
      const blockHeadOff = p.charId === 'girl' ? 14 : 12;
      for (const bl of this.stage.blocks) {
        if (bl.bumpAnim > 0) bl.bumpAnim = Math.max(0, bl.bumpAnim - dt);
        if (bl.broken) continue;
        // 上から着地（足元判定）
        if (p.vy >= 0 && prevBottom <= bl.y + 12 && this.aabb(p.x, p.y, p.w, p.h, bl.x, bl.y, bl.w, bl.h)) {
          p.y = bl.y - p.h;
          p.vy = 0;
          p.grounded = true;
          continue;
        }
        // 下から頭で叩く（ブロックの下から真上に突き上げた時のみ反応し、横から飛び乗る邪魔をしない）
        const headX = p.x + p.w * 0.5;
        const isUnderBlock = headX >= bl.x - 1 && headX <= bl.x + bl.w + 1;
        if (p.vy < 0 && isUnderBlock && prevTop >= bl.y + bl.h - 10 &&
          this.aabb(p.x, p.y - blockHeadOff, p.w, p.h + blockHeadOff, bl.x, bl.y, bl.w, bl.h)) {
          p.y = bl.y + bl.h + blockHeadOff;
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
          : (Math.random() > 0.45 ? '#60a5fa' : '#e0f2fe');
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
      // 破壊した木箱などから飛び出たコインのバウンド散らばり物理（固定配置コインはそのまま）
      for (const c of this.stage.coins) {
        if (c.collected) continue;
        if (c.scattered) {
          c.isDrop = true;
          c.vy += 520 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          // ステージ端からはみ出さない
          if (c.x < 12) { c.x = 12; c.vx = Math.abs(c.vx) * 0.6; }
          if (c.x > this.stage.width - 12) { c.x = this.stage.width - 12; c.vx = -Math.abs(c.vx) * 0.6; }
          // 地面・足場で弾む
          for (const s of this.stage.solids) {
            if (c.vy > 0 && c.x >= s.x && c.x <= s.x + s.w && c.y + 6 >= s.y && c.y - 6 <= s.y + 12) {
              c.y = s.y - 8;
              if ((c.bounces || 0) < 2) {
                c.vy = -Math.max(85, Math.abs(c.vy) * 0.52);
                c.vx *= 0.72;
                c.bounces = (c.bounces || 0) + 1;
              } else {
                c.vy = 0;
                c.vx = 0;
                c.scattered = false; // 落ち着いたら通常のゆらゆらコインとして待機（ドロップ寿命は継続）
              }
              break;
            }
          }
        }
        // ドロップコイン（固定配置以外）は10秒で消滅（残り2秒は点滅）
        if (c.isDrop) {
          c.dropAge = (c.dropAge || 0) + dt;
          if (c.dropAge >= 10.0) {
            c.collected = true;
          }
        }
      }

      const coinHeadExt = p.charId === 'girl' ? 24 : 18;
      for (const c of this.stage.coins) {
        if (c.collected) continue;
        if (this.aabb(p.x - 4, p.y - coinHeadExt, p.w + 8, p.h + coinHeadExt + 2, c.x - 6, c.y - 6, 12, 12)) {
          c.collected = true;
          this.collectedCoins += 1;
          this.walletCoins = (this.walletCoins || 0) + 1;
          this.score += 100;
          this.spawnHudFlyer(c.x, c.y, 'coin');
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
      if (mb && mb.defeated && mb.defeatTimer > 0) {
        mb.defeatTimer = Math.max(0, mb.defeatTimer - dt);
      } else if (mb && !mb.defeated) {
        mb.phase += dt * 5;
        if (mb.hitFlash > 0) mb.hitFlash -= dt;
        if (mb.reengageCd > 0) {
          mb.reengageCd = Math.max(0, mb.reengageCd - dt);
        } else {
          const dist = Math.abs((p.x + p.w / 2) - (mb.x + mb.w / 2));
          if (dist < 56 && Math.abs(p.y - mb.y) < 56) {
            this.startQuizBattle();
            return;
          }
        }
      }

      let meleeBox = null;
      if (p.attackTimer > 0 && p.activeMeleeWeapon) {
        meleeBox = p.activeMeleeWeapon === 'stick'
          ? { x: p.facing === 1 ? p.x + p.w - 2 : p.x - 26, y: p.y + 2, w: 28, h: p.h - 2 }
          : p.activeMeleeWeapon === 'colorbat'
          ? { x: p.facing === 1 ? p.x + p.w - 4 : p.x - 34, y: p.y - 4, w: 38, h: p.h + 4 }
          : p.activeMeleeWeapon === 'harisen'
          ? { x: p.facing === 1 ? p.x + p.w - 4 : p.x - 36, y: p.y - 10, w: 40, h: p.h + 10 }
          : { x: p.facing === 1 ? p.x + p.w - 6 : p.x - 32, y: p.y - 12, w: 38, h: p.h + 12 };
      }

      this.updateSwitchesAndShutters(dt, meleeBox);
      this.updateBreakables(dt, meleeBox);

      this.updateEnemies(dt, prevBottom, meleeBox);

      // ゴール判定（中ボス・小ボスをすべて撃破するまで非表示＆無効）
      const g = this.stage.goal;
      if (!this.hasAliveStageBoss() && this.aabb(p.x, p.y, p.w, p.h, g.x, g.y, g.w, g.h)) {
        this.score += 500 + this.stage.id * 100;
        AudioFX.updateInvincibleBGM(0, false);
        AudioFX.play('clear');
        this.spawnParticles(g.x + g.w / 2, g.y + 18, '#ffe28a', 14, 110);
        if (this.currentStageIndex >= STAGES.length - 1) {
          this.startEndingStory(() => {
            this.showEnding();
          });
        } else {
          this.playStoryScene(this.stage.id, 'outro', () => {
            this.setMode('clear');
          });
        }
        return;
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        pt.vy += 260 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      if (this.debris) {
        for (let i = this.debris.length - 1; i >= 0; i--) {
          const d = this.debris[i];
          d.life -= dt;
          d.vy += 520 * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.rot += d.vrot * dt;
          if (d.life <= 0 || d.y > CONFIG.STAGE_HEIGHT + 40) this.debris.splice(i, 1);
        }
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
      if (Math.abs(clampedCamX - this.camera.x) < 0.75) {
        this.camera.x = clampedCamX;
      } else {
        this.camera.x += (clampedCamX - this.camera.x) * Math.min(1, dt * 7.5);
      }
      if (Math.abs(this.camera.y) < 0.5) this.camera.y = 0;
      else this.camera.y += (0 - this.camera.y) * Math.min(1, dt * 8.5);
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
            this.showWaveCutin(`WAVE 1 / ${ar.waves.length} START!`);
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
            this.showWaveCutin(`WAVE ${ar.waveIndex + 1} / ${ar.waves.length}!`);
            this.spawnPopup((ar.leftX + ar.rightX) / 2, 118, `WAVE ${ar.waveIndex + 1} / ${ar.waves.length}!`, '#ffe066');
          } else {
            ar.cleared = true;
            ar.active = false;
            this.activeArena = null;
            if (!this.clearedArenas) this.clearedArenas = {};
            if (!this.clearedArenas[this.stage.id]) this.clearedArenas[this.stage.id] = {};
            const arKey = ar.label || String(this.stage.arenas.indexOf(ar));
            this.clearedArenas[this.stage.id][arKey] = true;
            this.goArrowTimer = 4.0;
            AudioFX.play('clear');
            this.spawnPopup((ar.leftX + ar.rightX) / 2, 112, 'LOCK RELEASE! GO >>', '#78ffaa');
          }
        }
      }
    },

    showWaveCutin(text) {
      if (!ui.waveCutin || !ui.waveCutinText) return;
      if (this._waveCutinTimer) clearTimeout(this._waveCutinTimer);
      ui.waveCutinText.textContent = text;
      ui.waveCutin.classList.remove('hidden', 'is-playing');
      void ui.waveCutin.offsetWidth;
      ui.waveCutin.classList.add('is-playing');
      this._waveCutinTimer = setTimeout(() => {
        ui.waveCutin.classList.add('hidden');
        ui.waveCutin.classList.remove('is-playing');
        this._waveCutinTimer = null;
      }, 1200);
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
        enemy.isWaveEnemy = true;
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
        this.spawnBlockDebris(bl.x + bl.w / 2, bl.y + bl.h / 2, 'brick', 8);
        return;
      }
      if (bl.used) {
        AudioFX.play('guard');
        return;
      }
      bl.used = true;
      bl.bumpAnim = 0.22;
      if (bl.drop === 'coin' || !bl.drop) {
        // 即取得せず、コインが上へ跳ねて左右へ散らばる
        AudioFX.play('item');
        this.spawnParticles(bl.x + bl.w / 2, bl.y - 4, '#ffe066', 8, 70);
        const dirs = [-1, 0, 1];
        dirs.forEach((dir, idx) => {
          this.stage.coins.push({
            x: bl.x + bl.w / 2,
            y: bl.y - 10,
            vx: dir * (72 + Math.random() * 42) + (Math.random() - 0.5) * 26,
            vy: -(195 + Math.random() * 65),
            bounces: 0,
            scattered: true,
            isDrop: true,
            dropAge: 0,
            collected: false,
            phase: idx * 0.9,
          });
        });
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

        // イノシシの延焼エフェクト（地面に残り続けてダメージ）
        if (ep.kind === 'fireTrail') {
          if (Math.random() < 0.18) {
            this.spawnParticles(ep.x + (Math.random() - 0.5) * ep.w, ep.y - ep.h * 0.6, Math.random() < 0.5 ? '#fb923c' : '#fde047', 1, 24);
          }
          if (ep.life > 0.2 && this.aabb(p.x, p.y, p.w, p.h, ep.x - ep.w * 0.45, ep.y - ep.h + 1, ep.w * 0.9, ep.h - 1)) {
            if (!p.isTransformed && p.starTimer <= 0) {
              this.damagePlayer();
            }
          }
          if (ep.life <= 0) this.enemyProjectiles.splice(i, 1);
          continue;
        }

        // 熊の地面隆起攻撃（遅延して下から突き上げ）
        if (ep.kind === 'groundSpike') {
          if (ep.delay > 0) {
            ep.delay -= dt;
            if (ep.delay <= 0) {
              this.spawnParticles(ep.x, ep.y - 2, ep.isBoss ? '#fde047' : '#d6c1a3', 5, 65);
            }
            continue;
          }
          ep.elapsed = (ep.elapsed || 0) + dt;
          const rise = 0.10;
          const hold = 0.24;
          const fall = 0.18;
          if (ep.elapsed < rise) {
            ep.curH = ep.maxH * (ep.elapsed / rise);
          } else if (ep.elapsed < rise + hold) {
            ep.curH = ep.maxH;
          } else if (ep.elapsed < rise + hold + fall) {
            ep.curH = ep.maxH * (1 - (ep.elapsed - rise - hold) / fall);
          } else {
            ep.curH = 0;
          }
          if (ep.curH >= 8 && this.aabb(p.x, p.y, p.w, p.h, ep.x - ep.w * 0.42, ep.y - ep.curH + 2, ep.w * 0.84, ep.curH - 2)) {
            if (!p.isTransformed && p.starTimer <= 0) {
              this.damagePlayer();
            }
          }
          if (ep.elapsed >= rise + hold + fall || ep.life <= 0) {
            this.enemyProjectiles.splice(i, 1);
          }
          continue;
        }

        // 蛇の毒の水たまり（一定時間で消滅）
        if (ep.kind === 'poisonPuddle') {
          if (Math.random() < 0.10) {
            this.spawnParticles(ep.x + (Math.random() - 0.5) * (ep.w - 4), ep.y - 2, Math.random() < 0.5 ? '#c084fc' : '#a3e635', 1, 18);
          }
          if (ep.life > 0.25 && this.aabb(p.x, p.y, p.w, p.h, ep.x - ep.w * 0.46, ep.y - ep.h, ep.w * 0.92, ep.h + 2)) {
            if (!p.isTransformed && p.starTimer <= 0) {
              this.damagePlayer();
            }
          }
          if (ep.life <= 0) this.enemyProjectiles.splice(i, 1);
          continue;
        }

        ep.vy += ep.gravity * dt;
        ep.x += ep.vx * dt;
        ep.y += ep.vy * dt;

        // 地面に当たったら消える（毒弾・フラスコは毒の水たまりを生成）
        let hitGround = false;
        let groundY = ep.y;
        for (const s of this.stage.solids) {
          if (s.kind === 'platform') continue;
          if (this.aabb(ep.x - ep.r, ep.y - ep.r, ep.r * 2, ep.r * 2, s.x, s.y, s.w, s.h)) {
            hitGround = true;
            groundY = s.y;
            this.spawnParticles(ep.x, s.y, ep.color, (ep.kind === 'poisonGlob' || ep.kind === 'chemFlask') ? 8 : 4, (ep.kind === 'poisonGlob' || ep.kind === 'chemFlask') ? 60 : 40);
            break;
          }
        }
        if (hitGround && (ep.kind === 'poisonGlob' || ep.kind === 'chemFlask')) {
          this.enemyProjectiles.push({
            x: ep.x, y: groundY, vx: 0, vy: 0, gravity: 0,
            w: ep.kind === 'chemFlask' ? 42 : 32, h: 6, r: ep.kind === 'chemFlask' ? 21 : 16,
            life: ep.kind === 'chemFlask' ? 4.2 : 3.8, maxLife: ep.kind === 'chemFlask' ? 4.2 : 3.8,
            color: '#a855f7', kind: 'poisonPuddle',
          });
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
        this.hitstopTimer = superBreak ? 0.04 : 0.025;
        this.spawnBlockDebris(bw.x + bw.w / 2, bw.y + bw.h / 2, bw._isRock ? 'stone' : 'wood', superBreak ? 14 : 10);
        // ボーナスアイテムを出現（コインは勢いよく散らばって弾む）
        if (bw.drop === 'coin') {
          const dirs = [-1, 0, 1];
          dirs.forEach((dir, idx) => {
            this.stage.coins.push({
              x: bw.x + bw.w / 2,
              y: bw.y + bw.h * 0.45,
              vx: dir * (78 + Math.random() * 44) + (Math.random() - 0.5) * 32,
              vy: -(175 + Math.random() * 75),
              bounces: 0,
              scattered: true,
              collected: false,
              phase: idx * 0.9,
            });
          });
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

      // 会話カットイン表示（一度負けた後は再戦セリフへ切替）
      this._cutinAfterCb = null;
      const lostBefore = !!(this.miniBossLostStages && this.miniBossLostStages[this.stage.id]);
      this.quiz.cutinLines = (lostBefore && Array.isArray(mb.retryLines) && mb.retryLines.length > 0)
        ? mb.retryLines
        : (Array.isArray(mb.lines) && mb.lines.length > 0 ? mb.lines : [mb.line || 'クイズで勝負だ！']);
      this.quiz.cutinLineIdx = 0;

      if (ui.cutinPlayerImg) {
        ui.cutinPlayerImg.src = this.selectedChar === 'boy' ? 'assets/pic/boy.png' : 'assets/pic/girl.png';
        ui.cutinPlayerImg.alt = CONFIG.CHARACTERS[this.selectedChar].name;
      }
      if (ui.cutinBossImg) {
        ui.cutinBossImg.src = mb.portrait || `assets/pic/Stage${this.stage.id}_boss.png`;
        ui.cutinBossImg.alt = mb.name;
        ui.cutinBossImg.classList.toggle('cutin-portrait-boss-large', this.stage.id === 10);
        ui.cutinBossImg.classList.toggle('cutin-portrait-boss-15x', this.stage.id >= 1 && this.stage.id <= 9);
      }
      if (ui.cutinBossName) ui.cutinBossName.textContent = mb.name;
      this.renderCutinLine();
      AudioFX.play('quizStart');
      this.setMode('cutin');
    },

    stopCutinTyping() {
      if (this._cutinTypeTimer) {
        clearInterval(this._cutinTypeTimer);
        this._cutinTypeTimer = null;
      }
      this._cutinTyping = false;
    },

    renderCutinLine() {
      this.stopCutinTyping();
      const lines = this.quiz.cutinLines || [''];
      const idx = this.quiz.cutinLineIdx || 0;
      const fullText = lines[idx] || '';
      this._cutinFullText = fullText;
      this._cutinCharIdx = 0;
      this._cutinTyping = fullText.length > 0;
      if (ui.cutinPage) ui.cutinPage.textContent = `${idx + 1} / ${lines.length}`;
      if (!ui.cutinBossLine) return;
      ui.cutinBossLine.textContent = '';

      if (!fullText) return;
      this._cutinTypeTimer = setInterval(() => {
        if (this.mode !== 'cutin') {
          this.stopCutinTyping();
          return;
        }
        this._cutinCharIdx += 1;
        const ch = fullText[this._cutinCharIdx - 1];
        ui.cutinBossLine.textContent = fullText.slice(0, this._cutinCharIdx);
        // 空白・句読点以外のときに軽いタイプ音を鳴らす
        if (ch && !/[\s　、。！？・…]/.test(ch)) {
          const pitch = 560 + (ch.charCodeAt(0) % 7) * 28;
          AudioFX.tone(pitch, pitch - 60, 0.028, 'triangle', 0.028);
        }
        if (this._cutinCharIdx >= fullText.length) {
          this.stopCutinTyping();
        }
      }, 45);
    },

    showDefeatCutin(mb, onAfter) {
      this._cutinAfterCb = typeof onAfter === 'function' ? onAfter : null;
      this.quiz.cutinLines = (mb && Array.isArray(mb.defeatLines) && mb.defeatLines.length > 0)
        ? mb.defeatLines
        : ['ぐぬぬ…！負けたぞ！通っていいぞ！'];
      this.quiz.cutinLineIdx = 0;
      if (ui.cutinPlayerImg) {
        ui.cutinPlayerImg.src = this.selectedChar === 'boy' ? 'assets/pic/boy.png' : 'assets/pic/girl.png';
        ui.cutinPlayerImg.alt = CONFIG.CHARACTERS[this.selectedChar].name;
      }
      if (ui.cutinBossImg && mb) {
        ui.cutinBossImg.src = mb.portrait || `assets/pic/Stage${this.stage.id}_boss.png`;
        ui.cutinBossImg.alt = mb.name;
        ui.cutinBossImg.classList.toggle('cutin-portrait-boss-large', this.stage.id === 10);
        ui.cutinBossImg.classList.toggle('cutin-portrait-boss-15x', this.stage.id >= 1 && this.stage.id <= 9);
      }
      if (ui.cutinBossName && mb) ui.cutinBossName.textContent = mb.name;
      this.renderCutinLine();
      this.setMode('cutin');
    },

    advanceCutinDialogue() {
      if (this._mgCountTimer) return;
      if (this._cutinTyping) {
        // 文字送り中にタップ/Enterされたら即座に全文表示
        this.stopCutinTyping();
        if (ui.cutinBossLine) ui.cutinBossLine.textContent = this._cutinFullText || '';
        return;
      }
      const lines = this.quiz.cutinLines || [];
      if (this.quiz.cutinLineIdx + 1 < lines.length) {
        this.quiz.cutinLineIdx += 1;
        this.renderCutinLine();
        AudioFX.play('cursor');
      } else if (this._cutinAfterCb) {
        const cb = this._cutinAfterCb;
        this._cutinAfterCb = null;
        cb();
      } else {
        // 共通ミニゲーム呼び出し枠（ステージ1はじゃんけん、2〜10は既存クイズバトルへ）
        const bossId = this.stage.id;
        this.startMiniGame(bossId, (result) => this.finishMiniGameBattle(result));
      }
    },

    /* =====================================================================
       共通ミニゲーム管理枠（ステージごとのミニゲームを安全に追加可能）
       ===================================================================== */
    runMiniGameCountdown(onDone) {
      if (this._mgCountTimer) { clearTimeout(this._mgCountTimer); this._mgCountTimer = null; }
      const steps = ['3', '2', '1', 'GO!'];
      let idx = 0;
      const showStep = () => {
        const label = steps[idx];
        if (ui.countdownText) {
          ui.countdownText.textContent = label;
          ui.countdownText.classList.remove('pop', 'go');
          void ui.countdownText.offsetWidth;
          ui.countdownText.classList.add('pop');
          if (label === 'GO!') ui.countdownText.classList.add('go');
        }
        if (ui.overlayCountdown) ui.overlayCountdown.classList.remove('hidden');
        if (label === 'GO!') {
          AudioFX.play('countGo');
          this._mgCountTimer = setTimeout(() => {
            this._mgCountTimer = null;
            if (ui.overlayCountdown) ui.overlayCountdown.classList.add('hidden');
            if (typeof onDone === 'function') onDone();
          }, 420);
          return;
        }
        AudioFX.play('countBeep');
        idx += 1;
        this._mgCountTimer = setTimeout(showStep, 700);
      };
      showStep();
    },

    startMiniGame(bossId, onComplete) {
      if (this._mgCountTimer) return;
      this._miniGameCallback = typeof onComplete === 'function' ? onComplete : null;
      const miniGameRegistry = {
        1: () => this.startJankenMiniGame(),
        2: () => this.startQuickDrawMiniGame(),
        3: () => this.startShellGameMiniGame(),
        4: () => this.startWhackMiniGame(),
        5: () => this.startSpotFakeMiniGame(),
        6: () => this.startFlashMemoryMiniGame(),
        7: () => this.startCompareMiniGame(),
        8: () => this.startMashMiniGame(),
        9: () => this.enterQuizBattle(),
        10: () => this.startStage10Rush(onComplete),
      };
      const launcher = miniGameRegistry[bossId];
      const run = () => {
        if (launcher) launcher();
        else this.enterQuizBattle();
      };
      this.runMiniGameCountdown(run);
    },

    finishMiniGameBattle(result = { won: false }) {
      if (this._jankenTimer) {
        clearTimeout(this._jankenTimer);
        this._jankenTimer = null;
      }
      const p = this.player;
      const mb = this.stage.miniBoss;
      // どちらの場合も小ボスの足場に着地した安全な状態で本編へ戻す（敗北時はエンカウント範囲外へ少し戻す）
      const safeLeft = (mb && typeof mb.groundLeft === 'number' ? mb.groundLeft : 0) + 12;
      const safeRight = (mb && typeof mb.groundRight === 'number' ? mb.groundRight : this.stage.width) - p.w - 12;
      const backOffset = result.won ? 28 : 86;
      const desiredX = mb ? (mb.x - p.w - backOffset) : p.x;
      p.x = safeRight >= safeLeft ? Math.max(safeLeft, Math.min(safeRight, desiredX)) : Math.max(0, desiredX);
      p.y = (mb ? mb.groundY : p.y + p.h) - p.h;
      p.vx = 0;
      p.vy = 0;
      p.grounded = true;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      this.camera.x = Math.max(0, Math.min(this.stage.width - CONFIG.VIRTUAL_WIDTH, p.x - CONFIG.VIRTUAL_WIDTH / 2));

      if (result.won && mb) {
        this.showDefeatCutin(mb, () => {
          mb.defeated = true;
          mb.defeatTimer = 1.6;
          this.stageDefeated = (this.stageDefeated || 0) + 1;
          this.score += 1000;
          AudioFX.play('clear');
          const dropKind = Math.random() < 0.5 ? 'heal' : 'coin';
          const dropLabel = dropKind === 'heal' ? '回復ハート' : 'ボーナスコイン';
          if (dropKind === 'coin') {
            for (let i = -1; i <= 1; i++) {
              this.stage.coins.push({ x: mb.x + mb.w / 2 + i * 18, y: mb.groundY - 22, collected: false, phase: i });
            }
          } else {
            this.stage.items.push({ kind: dropKind, x: mb.x + mb.w / 2, y: mb.groundY - 22, collected: false, phase: 0 });
          }
          this.setMode('playing');
          this.goArrowTimer = 3.0;
          this.spawnPopup(mb.x + mb.w / 2, mb.groundY - 38, `勝利! ${dropLabel}!`, '#4ade80');
        });
      } else {
        // 敗北時：再戦セリフフラグを立ててダメージ1（HP0なら残機減少）で本編へ戻る
        if (!this.miniBossLostStages) this.miniBossLostStages = {};
        this.miniBossLostStages[this.stage.id] = true;
        if (mb) mb.reengageCd = 2.0;
        p.hp = Math.max(0, p.hp - 1);
        this.stageDamage = (this.stageDamage || 0) + 1;
        if (p.hp <= 0) {
          this.setMode('playing');
          this.loseLifeOrGameOver();
        } else {
          p.invincibleTimer = CONFIG.PHYSICS.HURT_INVINCIBLE_TIME;
          this.setMode('playing');
          this.spawnPopup(p.x + p.w / 2, p.y - 12, 'まけちゃった… -1HP', '#fb7185');
        }
      }
    },

    /* ---------------------------------------------------------------------
       ステージ10「クマキング」ランダム3種の連続バトル
       --------------------------------------------------------------------- */
    startStage10Rush(finalCallback) {
      const pool = [
        { id: 1, name: 'じゃんけん',     run: () => this.startJankenMiniGame() },
        { id: 2, name: '早押し',         run: () => this.startQuickDrawMiniGame() },
        { id: 3, name: 'シャッフル当て', run: () => this.startShellGameMiniGame() },
        { id: 4, name: 'モグラ叩き',     run: () => this.startWhackMiniGame() },
        { id: 5, name: '間違い探し',     run: () => this.startSpotFakeMiniGame() },
        { id: 6, name: '記憶クイズ',     run: () => this.startFlashMemoryMiniGame() },
        { id: 7, name: '大小当て',       run: () => this.startCompareMiniGame() },
        { id: 8, name: '連打バトル',     run: () => this.startMashMiniGame() },
      ];
      // 重複なしでランダム3種を抽選
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      this._rushQueue = pool.slice(0, 3);
      this._rushIndex = 0;
      this._rushFinalCb = typeof finalCallback === 'function' ? finalCallback : (r) => this.finishMiniGameBattle(r);
      this.runNextRushRound();
    },

    runNextRushRound() {
      const item = this._rushQueue && this._rushQueue[this._rushIndex];
      if (!item) {
        const cb = this._rushFinalCb;
        this._rushFinalCb = null;
        this._rushQueue = null;
        if (cb) cb({ won: true });
        return;
      }
      const roundNum = this._rushIndex + 1;
      const total = this._rushQueue.length;
      const label = roundNum === total ? `最終戦 ${roundNum}/${total}：${item.name}` : `第${roundNum}戦 ${roundNum}/${total}：${item.name}`;
      this.showWaveCutin(label);
      AudioFX.play('quizStart');

      this._miniGameCallback = (result) => {
        if (!result || !result.won) {
          const cb = this._rushFinalCb;
          this._rushFinalCb = null;
          this._rushQueue = null;
          if (cb) cb({ won: false });
          return;
        }
        this._rushIndex += 1;
        this.runNextRushRound();
      };
      item.run();
    },

    /* ---------------------------------------------------------------------
       ステージ8「暴れイノシシ」連打バトル（クイズバトル画面を流用）
       --------------------------------------------------------------------- */
    clearMashTimers() {
      if (this._mashTickTimer) { clearInterval(this._mashTickTimer); this._mashTickTimer = null; }
      if (this._mashEndTimer) { clearTimeout(this._mashEndTimer); this._mashEndTimer = null; }
    },

    startMashMiniGame() {
      this.stopCutinTyping();
      this.clearMashTimers();
      this._mashActive = true;
      this._mashPower = 38; // 0: ボス勝利, 100: プレイヤー勝利
      this._mashTimeLeft = 10.0;
      const mb = this.stage.miniBoss;
      if (ui.battlePlayerName) ui.battlePlayerName.textContent = CONFIG.CHARACTERS[this.selectedChar].name;
      if (ui.quizBossName && mb) ui.quizBossName.textContent = mb.name;
      if (ui.quizProgress) ui.quizProgress.textContent = '連打勝負！';
      if (ui.battleBossBar) ui.battleBossBar.style.width = '100%';
      if (ui.mashBar) ui.mashBar.style.width = `${this._mashPower}%`;
      if (ui.mashTime) ui.mashTime.textContent = `残り：${this._mashTimeLeft.toFixed(1)}s`;
      if (ui.mashStatus) {
        ui.mashStatus.textContent = 'ボタン連打で押し返せ！！';
        ui.mashStatus.className = 'mash-status';
      }
      if (ui.btnMashPush) ui.btnMashPush.disabled = false;
      this.quiz.playerAttackAnim = 0;
      this.quiz.bossAttackAnim = 0;
      this.quiz.arenaShake = 0;
      this.quiz.particles = [];
      this.setMode('mash');
      this.renderBattleArena();

      this._mashTickTimer = setInterval(() => {
        if (this.mode !== 'mash' || !this._mashActive) {
          this.clearMashTimers();
          return;
        }
        const dt = 0.05;
        this._mashTimeLeft = Math.max(0, this._mashTimeLeft - dt);
        // 暴れイノシシの突進押し戻し（強め）
        this._mashPower = Math.max(0, this._mashPower - 26 * dt);
        if (ui.mashBar) ui.mashBar.style.width = `${this._mashPower.toFixed(1)}%`;
        if (ui.mashTime) ui.mashTime.textContent = `残り：${this._mashTimeLeft.toFixed(1)}s`;
        if (ui.battleBossBar) ui.battleBossBar.style.width = `${Math.max(0, 100 - this._mashPower).toFixed(1)}%`;
        if (this.quiz.playerAttackAnim > 0) this.quiz.playerAttackAnim = Math.max(0, this.quiz.playerAttackAnim - dt);
        if (this.quiz.bossAttackAnim > 0) this.quiz.bossAttackAnim = Math.max(0, this.quiz.bossAttackAnim - dt);
        if (this.quiz.arenaShake > 0) this.quiz.arenaShake = Math.max(0, this.quiz.arenaShake - dt);
        this.renderBattleArena();

        if (this._mashPower <= 0 || this._mashTimeLeft <= 0) {
          this.finishMashGame(false);
        }
      }, 50);
    },

    tapMashPush() {
      if (this.mode !== 'mash' || !this._mashActive) return;
      this._mashPower = Math.min(100, this._mashPower + 6.0);
      this.quiz.playerAttackAnim = 0.25;
      this.quiz.arenaShake = 0.08;
      this.spawnBattleParticles(240, 62, '#fde047', 6, 95);
      if (ui.mashBar) ui.mashBar.style.width = `${this._mashPower.toFixed(1)}%`;
      if (ui.battleBossBar) ui.battleBossBar.style.width = `${Math.max(0, 100 - this._mashPower).toFixed(1)}%`;
      AudioFX.tone(420 + this._mashPower * 4.2, 520 + this._mashPower * 4.2, 0.04, 'square', 0.045);

      if (this._mashPower >= 100) {
        this.finishMashGame(true);
      }
    },

    finishMashGame(won) {
      this._mashActive = false;
      this.clearMashTimers();
      if (ui.btnMashPush) ui.btnMashPush.disabled = true;
      if (won) {
        AudioFX.play('clear');
        this.spawnBattleParticles(350, 56, '#fde047', 22, 130);
        if (ui.mashStatus) {
          ui.mashStatus.textContent = '押し返した！！ かち！！';
          ui.mashStatus.className = 'mash-status win';
        }
      } else {
        AudioFX.play('wrong');
        this.quiz.bossAttackAnim = 0.5;
        if (ui.mashStatus) {
          ui.mashStatus.textContent = '押し負けちゃった… ダメージ1';
          ui.mashStatus.className = 'mash-status lose';
        }
      }
      this.renderBattleArena();
      this._mashEndTimer = setTimeout(() => {
        this._mashEndTimer = null;
        if (this.mode !== 'mash') return;
        const cb = this._miniGameCallback;
        this._miniGameCallback = null;
        if (cb) cb({ won });
      }, 1300);
    },

    /* ---------------------------------------------------------------------
       ステージ7「暴君いたち」大小当て（数字と漢字のスピード勝負）
       --------------------------------------------------------------------- */
    clearCompareTimers() {
      if (this._compareTickTimer) { clearInterval(this._compareTickTimer); this._compareTickTimer = null; }
      if (this._compareEndTimer) { clearTimeout(this._compareEndTimer); this._compareEndTimer = null; }
    },

    makeCompareQuestion() {
      // 最大は「万」まで（算用数字と漢字表記のペアをランダム生成）
      const pool = [
        { val: 10,     num: '10',     kanji: '十' },
        { val: 50,     num: '50',     kanji: '五十' },
        { val: 100,    num: '100',    kanji: '百' },
        { val: 300,    num: '300',    kanji: '三百' },
        { val: 500,    num: '500',    kanji: '五百' },
        { val: 1000,   num: '1000',   kanji: '千' },
        { val: 2000,   num: '2000',   kanji: '二千' },
        { val: 5000,   num: '5000',   kanji: '五千' },
        { val: 10000,  num: '10000',  kanji: '一万' },
        { val: 30000,  num: '30000',  kanji: '3万' },
        { val: 50000,  num: '50000',  kanji: '五万' },
        { val: 100000, num: '100000', kanji: '10万' },
        { val: 500000, num: '500000', kanji: '50万' },
        { val: 900000, num: '900000', kanji: '90万' },
      ];
      const aIdx = Math.floor(Math.random() * pool.length);
      let bIdx = Math.floor(Math.random() * pool.length);
      while (bIdx === aIdx) bIdx = Math.floor(Math.random() * pool.length);
      const a = pool[aIdx];
      const b = pool[bIdx];
      const leftIsKanji = Math.random() < 0.5;
      return {
        leftText: leftIsKanji ? a.kanji : a.num,
        rightText: leftIsKanji ? b.num : b.kanji,
        leftVal: a.val,
        rightVal: b.val,
        answer: a.val > b.val ? 'big' : 'small',
      };
    },

    renderCompareQuestion() {
      this._compareQ = this.makeCompareQuestion();
      if (ui.compareLeft) ui.compareLeft.textContent = this._compareQ.leftText;
      if (ui.compareRight) ui.compareRight.textContent = this._compareQ.rightText;
      if (ui.compareProgress) ui.compareProgress.textContent = `正解：${this._compareCount} / ${this._compareGoal}`;
      if (ui.compareStatus) {
        ui.compareStatus.textContent = 'どっちだ！？';
        ui.compareStatus.className = 'janken-result';
      }
      ui.compareBtns.forEach((btn) => { btn.disabled = false; });
    },

    startCompareMiniGame() {
      this.stopCutinTyping();
      this.clearCompareTimers();
      this._compareActive = false;
      this._compareCount = 0;
      this._compareGoal = 5;
      if (ui.compareHint) ui.compareHint.textContent = '「ヒヒヒ！ 数字と漢字、どっちが大きいか見抜けるか？」';
      if (ui.compareIntro) ui.compareIntro.classList.remove('hidden');
      if (ui.compareStage) ui.compareStage.classList.add('hidden');
      this.setMode('compare');
    },

    beginCompareGame() {
      this.clearCompareTimers();
      this._compareActive = true;
      this._compareCount = 0;
      this._compareTimeLeft = 15.0;
      if (ui.compareIntro) ui.compareIntro.classList.add('hidden');
      if (ui.compareStage) ui.compareStage.classList.remove('hidden');
      if (ui.compareTime) ui.compareTime.textContent = `残り：${this._compareTimeLeft.toFixed(1)}s`;
      this.renderCompareQuestion();
      AudioFX.play('select');

      this._compareTickTimer = setInterval(() => {
        if (this.mode !== 'compare' || !this._compareActive) {
          this.clearCompareTimers();
          return;
        }
        this._compareTimeLeft = Math.max(0, this._compareTimeLeft - 0.1);
        if (ui.compareTime) ui.compareTime.textContent = `残り：${this._compareTimeLeft.toFixed(1)}s`;
        if (this._compareTimeLeft <= 0) {
          this.finishCompareGame(false, '時間切れ…！');
        }
      }, 100);
    },

    answerCompare(ans) {
      if (this.mode !== 'compare' || !this._compareActive || !this._compareQ) return;
      const q = this._compareQ;
      if (ans !== q.answer) {
        this.finishCompareGame(
          false,
          `ハズレ！ ${q.leftText}(${q.leftVal}) は ${q.rightText}(${q.rightVal}) より「${q.answer === 'big' ? '大きい' : '小さい'}」`
        );
        return;
      }
      this._compareCount += 1;
      AudioFX.tone(620 + this._compareCount * 85, 760 + this._compareCount * 85, 0.07, 'triangle', 0.06);
      if (this._compareCount >= this._compareGoal) {
        this.finishCompareGame(true, '5問連続正解！！ かち！');
        return;
      }
      this.renderCompareQuestion();
    },

    finishCompareGame(won, statusText) {
      this._compareActive = false;
      this.clearCompareTimers();
      ui.compareBtns.forEach((btn) => { btn.disabled = true; });
      if (won) {
        AudioFX.play('clear');
        if (ui.compareHint) ui.compareHint.textContent = '「きっ…きさま、頭が回るな！」';
        if (ui.compareStatus) {
          ui.compareStatus.textContent = statusText;
          ui.compareStatus.className = 'janken-result win';
        }
      } else {
        AudioFX.play('wrong');
        if (ui.compareHint) ui.compareHint.textContent = '「ヒヒヒ！ ゼロの数にダマされたな！」';
        if (ui.compareStatus) {
          ui.compareStatus.textContent = statusText;
          ui.compareStatus.className = 'janken-result lose';
        }
      }
      this._compareEndTimer = setTimeout(() => {
        this._compareEndTimer = null;
        if (this.mode !== 'compare') return;
        const cb = this._miniGameCallback;
        this._miniGameCallback = null;
        if (cb) cb({ won });
      }, 1500);
    },

    /* ---------------------------------------------------------------------
       ステージ6「スパイシカ」記憶力クイズ（フラッシュ暗号）
       --------------------------------------------------------------------- */
    clearFlashTimers() {
      if (this._flashTimer) { clearInterval(this._flashTimer); this._flashTimer = null; }
      if (this._flashEndTimer) { clearTimeout(this._flashEndTimer); this._flashEndTimer = null; }
    },

    startFlashMemoryMiniGame() {
      this.stopCutinTyping();
      this.clearFlashTimers();
      this._flashSymbols = ['🔑', '💎', '💣', '⭐', '❤️'];
      this._flashCode = Array.from({ length: 4 }, () => Math.floor(Math.random() * 5));
      this._flashInput = [];
      this._flashState = 'intro';
      ui.flashSlots.forEach((el) => {
        el.textContent = '？';
        el.className = 'flash-slot';
      });
      ui.flashBtns.forEach((btn) => { btn.disabled = true; });
      if (ui.flashTimerBar) ui.flashTimerBar.style.width = '100%';
      if (ui.flashHint) ui.flashHint.textContent = '「・・・この暗号の並び、覚えられるかしら？」';
      if (ui.flashIntro) ui.flashIntro.classList.remove('hidden');
      if (ui.flashStage) ui.flashStage.classList.add('hidden');
      if (ui.flashStatus) {
        ui.flashStatus.textContent = 'しっかり覚えろ！';
        ui.flashStatus.className = 'janken-result';
      }
      this.setMode('flash');
    },

    beginFlashMemory() {
      this.clearFlashTimers();
      this._flashState = 'memorize';
      if (ui.flashIntro) ui.flashIntro.classList.add('hidden');
      if (ui.flashStage) ui.flashStage.classList.remove('hidden');
      ui.flashSlots.forEach((el, i) => {
        el.textContent = this._flashSymbols[this._flashCode[i]];
        el.className = 'flash-slot is-filled';
      });
      ui.flashBtns.forEach((btn) => { btn.disabled = true; });
      if (ui.flashStatus) {
        ui.flashStatus.textContent = '暗号を記憶しろ！';
        ui.flashStatus.className = 'janken-result';
      }
      AudioFX.play('item');

      const totalMs = 1800;
      const start = performance.now();
      this._flashTimer = setInterval(() => {
        if (this.mode !== 'flash' || this._flashState !== 'memorize') {
          this.clearFlashTimers();
          return;
        }
        const elapsed = performance.now() - start;
        const ratio = Math.max(0, 1 - elapsed / totalMs);
        if (ui.flashTimerBar) ui.flashTimerBar.style.width = `${(ratio * 100).toFixed(1)}%`;
        if (elapsed >= totalMs) {
          this.clearFlashTimers();
          this._flashState = 'input';
          ui.flashSlots.forEach((el) => {
            el.textContent = '？';
            el.className = 'flash-slot';
          });
          ui.flashBtns.forEach((btn) => { btn.disabled = false; });
          if (ui.flashStatus) ui.flashStatus.textContent = '同じ順番で入力せよ！';
          AudioFX.tone(660, 440, 0.08, 'triangle', 0.05);
        }
      }, 60);
    },

    pressFlashSymbol(symIdx) {
      if (this.mode !== 'flash' || this._flashState !== 'input') return;
      const pos = this._flashInput.length;
      if (pos >= this._flashCode.length) return;
      this._flashInput.push(symIdx);
      const slotEl = ui.flashSlots[pos];
      if (slotEl) slotEl.textContent = this._flashSymbols[symIdx];

      if (symIdx !== this._flashCode[pos]) {
        // 1つでも間違えたら失敗（正解も表示）
        this._flashState = 'done';
        ui.flashBtns.forEach((btn) => { btn.disabled = true; });
        if (slotEl) slotEl.classList.add('is-wrong');
        ui.flashSlots.forEach((el, i) => {
          if (i !== pos) {
            el.textContent = this._flashSymbols[this._flashCode[i]];
            el.classList.add('is-correct');
          }
        });
        AudioFX.play('wrong');
        if (ui.flashHint) ui.flashHint.textContent = '「フフッ、まだまだね！」';
        if (ui.flashStatus) {
          ui.flashStatus.textContent = `ミス！ 正解は ${this._flashCode.map((c) => this._flashSymbols[c]).join(' ')}`;
          ui.flashStatus.className = 'janken-result lose';
        }
        this._flashEndTimer = setTimeout(() => {
          this._flashEndTimer = null;
          if (this.mode !== 'flash') return;
          const cb = this._miniGameCallback;
          this._miniGameCallback = null;
          if (cb) cb({ won: false });
        }, 1600);
        return;
      }

      if (slotEl) slotEl.classList.add('is-correct');
      AudioFX.tone(540 + pos * 110, 620 + pos * 110, 0.07, 'triangle', 0.055);

      if (this._flashInput.length >= this._flashCode.length) {
        this._flashState = 'done';
        ui.flashBtns.forEach((btn) => { btn.disabled = true; });
        AudioFX.play('clear');
        if (ui.flashHint) ui.flashHint.textContent = '「・・・やるわね！ 解読されちゃった！」';
        if (ui.flashStatus) {
          ui.flashStatus.textContent = '解読成功！！ かち！！';
          ui.flashStatus.className = 'janken-result win';
        }
        this._flashEndTimer = setTimeout(() => {
          this._flashEndTimer = null;
          if (this.mode !== 'flash') return;
          const cb = this._miniGameCallback;
          this._miniGameCallback = null;
          if (cb) cb({ won: true });
        }, 1350);
      }
    },

    /* ---------------------------------------------------------------------
       ステージ5「化かしタヌキ」間違い探し（プレイキャラの顔5枚中1枚だけ変化）
       --------------------------------------------------------------------- */
    clearSpotTimers() {
      if (this._spotTickTimer) { clearInterval(this._spotTickTimer); this._spotTickTimer = null; }
      if (this._spotEndTimer) { clearTimeout(this._spotEndTimer); this._spotEndTimer = null; }
    },

    drawSpotFaceCards() {
      const src = this.selectedChar === 'boy' ? 'assets/pic/boy.png' : 'assets/pic/girl.png';
      // パッと見では気づきにくい絶妙な微差パターン（A:色味 / B:角度・位置・拡大 / C:隠しパーツ）
      const variants = [
        { id: 'hue',      label: '色合いが少し違う',   filter: 'hue-rotate(15deg)' },
        { id: 'saturate', label: '彩度が少し薄い',     filter: 'saturate(0.72)' },
        { id: 'bright',   label: '明るさが少し違う',   filter: 'brightness(1.13)' },
        { id: 'rotate',   label: '少し傾いている',     transform: 'rotate(4deg)' },
        { id: 'scale',    label: '少し拡大されている', transform: 'scale(1.07)' },
        { id: 'shift',    label: '少し横にズレている', transform: 'translateX(5px)' },
        { id: 'dot',      label: 'ほっぺ付近に小さな点', extra: 'dot' },
        { id: 'leafTip',  label: '髪の際に葉っぱの端っこ', extra: 'leafTip' },
      ];
      const chosen = variants[Math.floor(Math.random() * variants.length)];
      this._spotVariantLabel = chosen.label;

      const img = new Image();
      img.onload = () => {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const cropSize = Math.min(iw, ih) * 0.48;
        const sx = (iw - cropSize) * 0.5;
        const sy = ih * 0.04;

        ui.spotItems.forEach((btn, i) => {
          const cv = btn.querySelector('canvas');
          if (!cv) return;
          const c = cv.getContext('2d');
          const W = cv.width;
          const H = cv.height;
          const isFake = i === this._spotFakeIdx;

          // 前回のCSSフィルター・変形をリセットしてから偽物のみ適用
          cv.style.filter = isFake && chosen.filter ? chosen.filter : '';
          cv.style.transform = isFake && chosen.transform ? chosen.transform : '';

          c.clearRect(0, 0, W, H);
          c.save();
          c.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, W, H);
          c.restore();

          if (isFake && chosen.extra === 'dot') {
            // 小さな黒い点（ほくろ／ホコリ）を顔の隅・頬付近に描画
            c.save();
            c.fillStyle = 'rgba(24, 18, 16, 0.92)';
            c.beginPath();
            c.arc(W * 0.62, H * 0.60, 2.2, 0, Math.PI * 2);
            c.fill();
            c.restore();
          } else if (isFake && chosen.extra === 'leafTip') {
            // 髪の際の隅に小さな緑色の葉っぱの端っこだけ覗かせる
            c.save();
            c.translate(W * 0.74, H * 0.14);
            c.rotate(-0.48);
            c.fillStyle = '#4ade80';
            c.strokeStyle = '#14532d';
            c.lineWidth = 1.6;
            c.beginPath();
            c.ellipse(0, 0, 6.5, 3.2, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.restore();
          }
        });
      };
      img.src = src;
    },

    startSpotFakeMiniGame() {
      this.stopCutinTyping();
      this.clearSpotTimers();
      this._spotActive = false;
      this._spotFakeIdx = Math.floor(Math.random() * ui.spotItems.length);
      ui.spotItems.forEach((btn) => {
        btn.disabled = false;
        btn.classList.remove('is-correct', 'is-wrong');
      });
      if (ui.spotHint) ui.spotHint.textContent = '「ポンポーン！ 9枚のうち1枚だけ化けておるぞ！」';
      if (ui.spotIntro) ui.spotIntro.classList.remove('hidden');
      if (ui.spotStage) ui.spotStage.classList.add('hidden');
      if (ui.spotStatus) {
        ui.spotStatus.textContent = 'よーく見比べて選べ！';
        ui.spotStatus.className = 'janken-result';
      }
      this.drawSpotFaceCards();
      this.setMode('spot');
    },

    beginSpotFakeGame() {
      this.clearSpotTimers();
      this._spotActive = true;
      this._spotTimeLeft = 10.0;
      if (ui.spotIntro) ui.spotIntro.classList.add('hidden');
      if (ui.spotStage) ui.spotStage.classList.remove('hidden');
      if (ui.spotTime) ui.spotTime.textContent = `残り：${this._spotTimeLeft.toFixed(1)}s`;
      AudioFX.play('select');

      this._spotTickTimer = setInterval(() => {
        if (this.mode !== 'spot' || !this._spotActive) {
          this.clearSpotTimers();
          return;
        }
        this._spotTimeLeft = Math.max(0, this._spotTimeLeft - 0.1);
        if (ui.spotTime) ui.spotTime.textContent = `残り：${this._spotTimeLeft.toFixed(1)}s`;
        if (this._spotTimeLeft <= 0) {
          this.finishSpotFakeGame(false, -1);
        }
      }, 100);
    },

    pickSpotFakeItem(idx) {
      if (this.mode !== 'spot' || !this._spotActive) return;
      this.finishSpotFakeGame(idx === this._spotFakeIdx, idx);
    },

    finishSpotFakeGame(won, pickedIdx) {
      this._spotActive = false;
      this.clearSpotTimers();
      ui.spotItems.forEach((btn) => { btn.disabled = true; });
      const fakeBtn = ui.spotItems[this._spotFakeIdx];
      if (fakeBtn) fakeBtn.classList.add('is-correct');
      if (!won && pickedIdx >= 0 && ui.spotItems[pickedIdx]) {
        ui.spotItems[pickedIdx].classList.add('is-wrong');
      }

      if (won) {
        AudioFX.play('correct');
        if (ui.spotHint) ui.spotHint.textContent = '「むむっ！ わしの化けを見破るとは…！」';
        if (ui.spotStatus) {
          ui.spotStatus.textContent = `見破った！ 正解は ${this._spotFakeIdx + 1}番（${this._spotVariantLabel}）！`;
          ui.spotStatus.className = 'janken-result win';
        }
      } else {
        AudioFX.play('wrong');
        if (ui.spotHint) ui.spotHint.textContent = '「ポンポーン！ 見事にダマされたな！」';
        if (ui.spotStatus) {
          ui.spotStatus.textContent = pickedIdx < 0
            ? `時間切れ… 正解は ${this._spotFakeIdx + 1}番（${this._spotVariantLabel}）`
            : `ハズレ… 正解は ${this._spotFakeIdx + 1}番（${this._spotVariantLabel}）`;
          ui.spotStatus.className = 'janken-result lose';
        }
      }

      this._spotEndTimer = setTimeout(() => {
        this._spotEndTimer = null;
        if (this.mode !== 'spot') return;
        const cb = this._miniGameCallback;
        this._miniGameCallback = null;
        if (cb) cb({ won });
      }, 1600);
    },

    /* ---------------------------------------------------------------------
       ステージ4「ヤンキーウサギ」モグラ叩き（フェイント付き）
       --------------------------------------------------------------------- */
    clearWhackTimers() {
      if (this._whackSpawnTimer) { clearTimeout(this._whackSpawnTimer); this._whackSpawnTimer = null; }
      if (this._whackTickTimer) { clearInterval(this._whackTickTimer); this._whackTickTimer = null; }
      if (this._whackEndTimer) { clearTimeout(this._whackEndTimer); this._whackEndTimer = null; }
    },

    makeRabbitSvg(frameIdx) {
      // 各コマの正確な非透過X範囲（隣の絵柄の映り込みを完全防止）
      const slices = [
        [50,   300],
        [377,  300],
        [704,  300],
        [1030, 300],
        [1357, 301],
        [1682, 296],
        [1989, 311],
        [2309, 331],
      ];
      const f = Math.max(0, Math.min(7, frameIdx));
      const [sx, sw] = slices[f];
      const cid = `rabClip_${f}`;
      return `<svg viewBox="${sx} 0 ${sw} 339" preserveAspectRatio="xMidYMid meet" style="overflow:hidden" aria-hidden="true"><defs><clipPath id="${cid}"><rect x="${sx}" y="0" width="${sw}" height="339"/></clipPath></defs><image href="assets/character/rabit.png" width="2688" height="339" clip-path="url(#${cid})"/></svg>`;
    },

    makeFakeRabbitSvg(frameIdx) {
      // 偽物ウサギ（各コマの正確な非透過X範囲・隣の絵柄の映り込み防止）
      const slices = [
        [50,   299], // 0: ブランク（空の穴）
        [377,  299], // 1: 顔出し
        [704,  300], // 2: 爆弾持ち笑い
        [1030, 304], // 3: 両手爆弾
        [1357, 301], // 4: 爆弾持ち
        [1684, 299], // 5: 爆発！
        [2011, 298], // 6: 真っ黒焦げ
        [2338, 301], // 7: 煙を出して引っ込む
      ];
      const f = Math.max(0, Math.min(7, frameIdx));
      const [sx, sw] = slices[f];
      const cid = `fakeRabClip_${f}`;
      return `<svg viewBox="${sx} 0 ${sw} 316" preserveAspectRatio="xMidYMid meet" style="overflow:hidden" aria-hidden="true"><defs><clipPath id="${cid}"><rect x="${sx}" y="0" width="${sw}" height="316"/></clipPath></defs><image href="assets/character/fakerabit.png" width="2688" height="316" clip-path="url(#${cid})"/></svg>`;
    },

    resetWhackHoles() {
      this._whackTypes = ['none', 'none', 'none', 'none', 'none', 'none'];
      ui.whackHoles.forEach((btn) => {
        btn.classList.remove('is-rabbit', 'is-feint', 'is-hit', 'is-bad');
        const t = btn.querySelector('.whack-target');
        if (t) t.innerHTML = this.makeFakeRabbitSvg(0);
      });
    },

    startWhackMiniGame() {
      this.stopCutinTyping();
      this.clearWhackTimers();
      this._whackActive = false;
      this.resetWhackHoles();
      if (ui.whackHint) ui.whackHint.textContent = '「あらら〜あたしを捕まえられるかな？」';
      if (ui.whackIntro) ui.whackIntro.classList.remove('hidden');
      if (ui.whackStage) ui.whackStage.classList.add('hidden');
      if (ui.whackStatus) {
        ui.whackStatus.textContent = 'ねらって叩け！';
        ui.whackStatus.className = 'janken-result';
      }
      this.setMode('whack');
    },

    beginWhackGame() {
      this.clearWhackTimers();
      this.resetWhackHoles();
      this._whackActive = true;
      this._whackHitCount = 0;
      this._whackGoal = 5;
      this._whackTimeLeft = 15.0;
      if (ui.whackIntro) ui.whackIntro.classList.add('hidden');
      if (ui.whackStage) ui.whackStage.classList.remove('hidden');
      if (ui.whackHits) ui.whackHits.textContent = `ヒット：0 / ${this._whackGoal}`;
      if (ui.whackTime) ui.whackTime.textContent = `残り：${this._whackTimeLeft.toFixed(1)}s`;
      AudioFX.play('select');

      this._whackTickTimer = setInterval(() => {
        if (this.mode !== 'whack' || !this._whackActive) {
          this.clearWhackTimers();
          return;
        }
        this._whackTimeLeft = Math.max(0, this._whackTimeLeft - 0.1);
        if (ui.whackTime) ui.whackTime.textContent = `残り：${this._whackTimeLeft.toFixed(1)}s`;
        if (this._whackTimeLeft <= 0) {
          this.finishWhackGame(false);
        }
      }, 100);

      this.spawnWhackTarget();
    },

    spawnWhackTarget() {
      if (this.mode !== 'whack' || !this._whackActive) return;
      this.resetWhackHoles();
      const idx = Math.floor(Math.random() * 6);
      const isFeint = Math.random() < 0.34;
      this._whackTypes[idx] = isFeint ? 'feint' : 'rabbit';
      const btn = ui.whackHoles[idx];
      if (btn) {
        btn.classList.add(isFeint ? 'is-feint' : 'is-rabbit');
        const t = btn.querySelector('.whack-target');
        if (t) {
          if (isFeint) {
            // 偽物ウサギ：顔出し（コマ1）→ 爆弾持ち出現（コマ2/3/4）
            t.innerHTML = this.makeFakeRabbitSvg(1);
            const popFrame = 2 + Math.floor(Math.random() * 3);
            setTimeout(() => {
              if (this.mode === 'whack' && this._whackTypes[idx] === 'feint' && t.parentElement === btn) {
                t.innerHTML = this.makeFakeRabbitSvg(popFrame);
              }
            }, 65);
          } else {
            // 顔出し（コマ1）→ ぴょこっと出現（コマ2 or 3）
            t.innerHTML = this.makeRabbitSvg(1);
            const popFrame = Math.random() < 0.5 ? 2 : 3;
            setTimeout(() => {
              if (this.mode === 'whack' && this._whackTypes[idx] === 'rabbit' && t.parentElement === btn) {
                t.innerHTML = this.makeRabbitSvg(popFrame);
              }
            }, 65);
          }
        }
      }
      // フェイントと本物の出現時間を少し短めにテンポよく
      const stayMs = isFeint ? (650 + Math.random() * 250) : (680 + Math.random() * 300);
      this._whackSpawnTimer = setTimeout(() => {
        if (this.mode !== 'whack' || !this._whackActive) return;
        this.resetWhackHoles();
        this._whackSpawnTimer = setTimeout(() => this.spawnWhackTarget(), 180 + Math.random() * 220);
      }, stayMs);
    },

    tapWhackHole(idx) {
      if (this.mode !== 'whack' || !this._whackActive) return;
      const kind = this._whackTypes[idx];
      if (kind === 'none') return;
      this._whackTypes[idx] = 'none';
      const btn = ui.whackHoles[idx];

      if (kind === 'rabbit') {
        this._whackHitCount += 1;
        AudioFX.play('correct');
        if (btn) {
          btn.classList.remove('is-rabbit');
          btn.classList.add('is-hit');
          const t = btn.querySelector('.whack-target');
          if (t) {
            // 右2枚：叩いたあと（コマ6: びっくり→コマ7: ペチャンコ）
            t.innerHTML = this.makeRabbitSvg(6);
            setTimeout(() => {
              if (this.mode === 'whack' && btn.classList.contains('is-hit') && t.parentElement === btn) {
                t.innerHTML = this.makeRabbitSvg(7);
              }
            }, 110);
          }
        }
        if (ui.whackHits) ui.whackHits.textContent = `ヒット：${this._whackHitCount} / ${this._whackGoal}`;
        if (ui.whackStatus) {
          ui.whackStatus.textContent = 'ナイス！ ヒット！';
          ui.whackStatus.className = 'janken-result win';
        }
        if (this._whackHitCount >= this._whackGoal) {
          this.finishWhackGame(true);
          return;
        }
      } else {
        this._whackHitCount = Math.max(0, this._whackHitCount - 1);
        AudioFX.play('wrong');
        if (btn) {
          btn.classList.remove('is-feint');
          btn.classList.add('is-bad');
          const t = btn.querySelector('.whack-target');
          if (t) {
            // 偽物ウサギを叩いたとき：爆発（コマ5）→ 焦げ（コマ6）
            t.innerHTML = this.makeFakeRabbitSvg(5);
            setTimeout(() => {
              if (this.mode === 'whack' && btn.classList.contains('is-bad') && t.parentElement === btn) {
                t.innerHTML = this.makeFakeRabbitSvg(6);
              }
            }, 110);
          }
        }
        if (ui.whackHits) ui.whackHits.textContent = `ヒット：${this._whackHitCount} / ${this._whackGoal}`;
        if (ui.whackStatus) {
          ui.whackStatus.textContent = '偽物ウサギだ！ -1！';
          ui.whackStatus.className = 'janken-result lose';
        }
      }

      if (this._whackSpawnTimer) clearTimeout(this._whackSpawnTimer);
      this._whackSpawnTimer = setTimeout(() => {
        if (this.mode !== 'whack' || !this._whackActive) return;
        this.spawnWhackTarget();
      }, 220);
    },

    finishWhackGame(won) {
      this._whackActive = false;
      this.clearWhackTimers();
      this.resetWhackHoles();
      if (won) {
        AudioFX.play('clear');
        if (ui.whackHint) ui.whackHint.textContent = '「きゃっ！ やるじゃん！」';
        if (ui.whackStatus) {
          ui.whackStatus.textContent = '5回ヒット！ かち！！';
          ui.whackStatus.className = 'janken-result win';
        }
      } else {
        AudioFX.play('wrong');
        if (ui.whackHint) ui.whackHint.textContent = '「あはは！ おっせーな！」';
        if (ui.whackStatus) {
          ui.whackStatus.textContent = '時間切れ… ダメージ1';
          ui.whackStatus.className = 'janken-result lose';
        }
      }
      this._whackEndTimer = setTimeout(() => {
        this._whackEndTimer = null;
        if (this.mode !== 'whack') return;
        const cb = this._miniGameCallback;
        this._miniGameCallback = null;
        if (cb) cb({ won });
      }, 1250);
    },

    /* ---------------------------------------------------------------------
       ステージ3「盗人カラス」シャッフル当て（3つのコップ）ミニゲーム
       --------------------------------------------------------------------- */
    clearShellTimers() {
      if (this._shellTimer) { clearTimeout(this._shellTimer); this._shellTimer = null; }
    },

    positionShellCups() {
      const offsets = [-132, 0, 132];
      for (let slot = 0; slot < 3; slot++) {
        const cupId = this._shellOrder[slot];
        const el = ui.shellCups[cupId];
        if (el) el.style.transform = `translateX(${offsets[slot]}px)`;
      }
    },

    startShellGameMiniGame() {
      this.stopCutinTyping();
      this.clearShellTimers();
      this._shellState = 'intro';
      this._shellOrder = [0, 1, 2]; // slot -> cupId
      this._shellGemCup = Math.floor(Math.random() * 3);
      ui.shellCups.forEach((el, id) => {
        if (!el) return;
        el.classList.remove('is-lifted', 'is-pickable', 'is-correct', 'is-wrong');
        el.classList.toggle('has-gem', id === this._shellGemCup);
      });
      this.positionShellCups();
      if (ui.shellHint) ui.shellHint.textContent = '「カッカー！ お宝がどのコップか当ててみな！」';
      if (ui.shellIntro) ui.shellIntro.classList.remove('hidden');
      if (ui.shellStage) ui.shellStage.classList.add('hidden');
      if (ui.shellStatus) {
        ui.shellStatus.textContent = 'お宝をかくすぞ…';
        ui.shellStatus.className = 'janken-result';
      }
      this.setMode('shell');
    },

    beginShellShuffle() {
      this.clearShellTimers();
      this._shellState = 'reveal';
      if (ui.shellIntro) ui.shellIntro.classList.add('hidden');
      if (ui.shellStage) ui.shellStage.classList.remove('hidden');
      this.positionShellCups();
      const gemEl = ui.shellCups[this._shellGemCup];
      if (gemEl) gemEl.classList.add('is-lifted');
      if (ui.shellStatus) ui.shellStatus.textContent = 'お宝はここだ！ よく見ろよ！';
      AudioFX.play('item');

      this._shellTimer = setTimeout(() => {
        if (this.mode !== 'shell') return;
        if (gemEl) gemEl.classList.remove('is-lifted');
        if (ui.shellStatus) ui.shellStatus.textContent = 'シャッフル開始！';
        this._shellTimer = setTimeout(() => {
          this.runShellSwapStep(6);
        }, 420);
      }, 1150);
    },

    runShellSwapStep(remaining) {
      if (this.mode !== 'shell') return;
      if (remaining <= 0) {
        this._shellState = 'pick';
        ui.shellCups.forEach((el) => { if (el) el.classList.add('is-pickable'); });
        if (ui.shellStatus) ui.shellStatus.textContent = 'お宝はどのコップだ？ タップして選べ！';
        if (ui.shellHint) ui.shellHint.textContent = '「さあ、どれだと思う？ 1回勝負だ！」';
        return;
      }
      // 異なる2つのスロットを選んで入れ替え
      const a = Math.floor(Math.random() * 3);
      let b = Math.floor(Math.random() * 2);
      if (b >= a) b += 1;
      const tmp = this._shellOrder[a];
      this._shellOrder[a] = this._shellOrder[b];
      this._shellOrder[b] = tmp;
      this.positionShellCups();
      AudioFX.tone(420 + (6 - remaining) * 55, 320, 0.06, 'triangle', 0.045);

      this._shellTimer = setTimeout(() => {
        this.runShellSwapStep(remaining - 1);
      }, 420);
    },

    pickShellCup(cupId) {
      if (this.mode !== 'shell' || this._shellState !== 'pick') return;
      this._shellState = 'done';
      this.clearShellTimers();
      ui.shellCups.forEach((el) => { if (el) el.classList.remove('is-pickable'); });

      const won = cupId === this._shellGemCup;
      const chosenEl = ui.shellCups[cupId];
      const gemEl = ui.shellCups[this._shellGemCup];
      if (chosenEl) chosenEl.classList.add('is-lifted', won ? 'is-correct' : 'is-wrong');
      if (!won && gemEl) gemEl.classList.add('is-lifted', 'is-correct');

      if (won) {
        AudioFX.play('correct');
        if (ui.shellHint) ui.shellHint.textContent = '「カッカーッ！ 見抜かれたか！」';
        if (ui.shellStatus) {
          ui.shellStatus.textContent = 'みつけた！！ かち！';
          ui.shellStatus.className = 'janken-result win';
        }
      } else {
        AudioFX.play('wrong');
        if (ui.shellHint) ui.shellHint.textContent = '「カッカー！ ハズレだな！ いただき！」';
        if (ui.shellStatus) {
          ui.shellStatus.textContent = 'ハズレ… ダメージ1';
          ui.shellStatus.className = 'janken-result lose';
        }
      }

      this._shellTimer = setTimeout(() => {
        this._shellTimer = null;
        if (this.mode !== 'shell') return;
        const cb = this._miniGameCallback;
        this._miniGameCallback = null;
        if (cb) cb({ won });
      }, 1350);
    },

    /* ---------------------------------------------------------------------
       ステージ2「非行バト」早押し（刹那の見切り）ミニゲーム
       --------------------------------------------------------------------- */
    clearQuickDrawTimers() {
      if (this._qdWaitTimer) { clearTimeout(this._qdWaitTimer); this._qdWaitTimer = null; }
      if (this._qdLoseTimer) { clearTimeout(this._qdLoseTimer); this._qdLoseTimer = null; }
      if (this._qdEndTimer) { clearTimeout(this._qdEndTimer); this._qdEndTimer = null; }
    },

    startQuickDrawMiniGame() {
      this.stopCutinTyping();
      this.clearQuickDrawTimers();
      this._qdState = 'intro';
      if (ui.qdPlayerImg) {
        ui.qdPlayerImg.src = this.selectedChar === 'boy' ? 'assets/pic/boy.png' : 'assets/pic/girl.png';
        ui.qdPlayerImg.classList.remove('is-dash');
      }
      const bossImg = ui.overlayQuickdraw ? ui.overlayQuickdraw.querySelector('.qd-portrait.boss') : null;
      if (bossImg) bossImg.classList.remove('is-dash');
      if (ui.qdIntro) ui.qdIntro.classList.remove('hidden');
      if (ui.qdStage) ui.qdStage.classList.add('hidden');
      if (ui.qdTime) ui.qdTime.textContent = '';
      this.setMode('quickdraw');
    },

    beginQuickDrawDuel() {
      this.clearQuickDrawTimers();
      this._qdState = 'waiting';
      if (ui.qdIntro) ui.qdIntro.classList.add('hidden');
      if (ui.qdStage) ui.qdStage.classList.remove('hidden');
      if (ui.qdSignal) {
        ui.qdSignal.textContent = '…';
        ui.qdSignal.className = 'qd-signal';
      }
      if (ui.qdStatus) ui.qdStatus.textContent = 'メンチを切り合っている… じっと待て！';
      if (ui.qdTime) ui.qdTime.textContent = '';
      AudioFX.play('select');

      // 1.6〜4.0秒のランダム後に「！」を点灯
      const delay = 1600 + Math.random() * 2400;
      this._qdWaitTimer = setTimeout(() => {
        this._qdWaitTimer = null;
        if (this.mode !== 'quickdraw' || this._qdState !== 'waiting') return;
        this._qdState = 'flash';
        this._qdFlashAt = performance.now();
        if (ui.qdSignal) {
          ui.qdSignal.textContent = '！';
          ui.qdSignal.className = 'qd-signal is-flash';
        }
        if (ui.qdStatus) ui.qdStatus.textContent = '今だッ！！ タップ！！';
        AudioFX.tone(1320, 1760, 0.14, 'square', 0.085);

        // 0.72秒以内に押せなければボスの先制で負け
        this._qdLoseTimer = setTimeout(() => {
          this._qdLoseTimer = null;
          if (this.mode !== 'quickdraw' || this._qdState !== 'flash') return;
          this.resolveQuickDraw(false, 'おそかった…！ 非行バトの勝ち！', '');
        }, 720);
      }, delay);
    },

    triggerQuickDrawStrike() {
      if (this.mode !== 'quickdraw') return;
      if (this._qdState === 'waiting') {
        this.clearQuickDrawTimers();
        this.resolveQuickDraw(false, 'フライング！ お手つき負け！', '早押しすぎた…');
        return;
      }
      if (this._qdState === 'flash') {
        const reactSec = (performance.now() - this._qdFlashAt) / 1000;
        this.clearQuickDrawTimers();
        const label = reactSec < 0.25 ? '神速！！' : (reactSec < 0.42 ? 'はやい！' : 'せーフ！');
        this.resolveQuickDraw(true, `見切った！ ${label}`, `反応速度：${reactSec.toFixed(2)}秒`);
      }
    },

    resolveQuickDraw(won, statusText, timeText) {
      this._qdState = 'done';
      if (ui.qdSignal) {
        ui.qdSignal.textContent = won ? '勝' : '敗';
        ui.qdSignal.className = `qd-signal ${won ? 'is-win' : 'is-lose'}`;
      }
      if (ui.qdStatus) ui.qdStatus.textContent = statusText;
      if (ui.qdTime) ui.qdTime.textContent = timeText;
      const bossImg = ui.overlayQuickdraw ? ui.overlayQuickdraw.querySelector('.qd-portrait.boss') : null;
      if (won) {
        AudioFX.play('correct');
        if (ui.qdPlayerImg) ui.qdPlayerImg.classList.add('is-dash');
      } else {
        AudioFX.play('wrong');
        if (bossImg) bossImg.classList.add('is-dash');
      }
      this._qdEndTimer = setTimeout(() => {
        this._qdEndTimer = null;
        if (this.mode !== 'quickdraw') return;
        const cb = this._miniGameCallback;
        this._miniGameCallback = null;
        if (cb) cb({ won });
      }, 1300);
    },

    /* ---------------------------------------------------------------------
       ステージ1「ネズミ親分」じゃんけんミニゲーム（1回勝負・あいこ再戦）
       --------------------------------------------------------------------- */
    clearJankenTimers() {
      if (this._jankenTimer) { clearTimeout(this._jankenTimer); this._jankenTimer = null; }
      if (this._jankenBeatTimer) { clearTimeout(this._jankenBeatTimer); this._jankenBeatTimer = null; }
      if (this._jankenLateTimer) { clearTimeout(this._jankenLateTimer); this._jankenLateTimer = null; }
    },

    runJankenChant(isDraw = false) {
      this.clearJankenTimers();
      this._jankenLocked = false;
      this._jankenPhase = 'ready';
      const beats = isDraw ? ['あいこ…', 'で…', 'しょ！'] : ['じゃん…', 'けん…', 'ぽん！'];
      if (ui.jankenHandBoxes) ui.jankenHandBoxes.forEach((b) => b.classList.remove('is-win', 'is-lose'));
      if (ui.jankenButtons) ui.jankenButtons.forEach((btn) => { btn.disabled = false; });
      if (ui.jankenPlayerHand) ui.jankenPlayerHand.textContent = '？';
      if (ui.jankenPlayerText) ui.jankenPlayerText.textContent = 'タイミングを合わせろ';
      if (ui.jankenBossHand) ui.jankenBossHand.textContent = '？';
      if (ui.jankenBossText) ui.jankenBossText.textContent = '準備中';

      let step = 0;
      const tick = () => {
        if (this.mode !== 'minigame' || this._jankenLocked) return;
        const word = beats[step];
        if (ui.jankenResult) {
          ui.jankenResult.textContent = word;
          ui.jankenResult.className = step === 2 ? 'janken-result win' : 'janken-result';
        }
        if (step < 2) {
          AudioFX.play('countBeep');
          step += 1;
          this._jankenBeatTimer = setTimeout(tick, 750);
        } else {
          // 「ぽん！」／「しょ！」で受付開始（1.2秒以内に出さないと遅出し負け！）
          this._jankenPhase = 'go';
          AudioFX.play('countGo');
          if (ui.jankenPlayerText) ui.jankenPlayerText.textContent = '今だ！ えらべ！';
          this._jankenLateTimer = setTimeout(() => {
            this._jankenLateTimer = null;
            if (this.mode !== 'minigame' || this._jankenLocked) return;
            this._jankenLocked = true;
            this._jankenPhase = 'done';
            if (ui.jankenButtons) ui.jankenButtons.forEach((btn) => { btn.disabled = true; });
            AudioFX.play('wrong');
            if (ui.jankenHint) ui.jankenHint.textContent = '「チューハハ！ おせぇぞ！ 遅出しはわしの勝ちだ！」';
            if (ui.jankenResult) {
              ui.jankenResult.textContent = '遅出し！ 負け… ダメージ1';
              ui.jankenResult.className = 'janken-result lose';
            }
            if (ui.jankenHandBoxes[0]) ui.jankenHandBoxes[0].classList.add('is-lose');
            if (ui.jankenHandBoxes[1]) ui.jankenHandBoxes[1].classList.add('is-win');
            this._jankenTimer = setTimeout(() => {
              this._jankenTimer = null;
              if (this.mode !== 'minigame') return;
              const cb = this._miniGameCallback;
              this._miniGameCallback = null;
              if (cb) cb({ won: false });
            }, 1350);
          }, 1200);
        }
      };
      tick();
    },

    startJankenMiniGame() {
      this.stopCutinTyping();
      this.clearJankenTimers();
      const mb = this.stage.miniBoss;
      if (ui.jankenBossImg && mb) ui.jankenBossImg.src = mb.portrait || 'assets/pic/Stage1_boss.png';
      if (ui.jankenBossName && mb) ui.jankenBossName.textContent = mb.name;
      if (ui.jankenPlayerLabel) ui.jankenPlayerLabel.textContent = CONFIG.CHARACTERS[this.selectedChar].name;
      if (ui.jankenHint) ui.jankenHint.textContent = '「チュー！ 「ぽん！」に合わせて手を出せ！ 早出し・遅出しは負けだ！」';
      this.setMode('minigame');
      this.runJankenChant(false);
    },

    playJankenHand(playerHand) {
      if (this._jankenLocked || this.mode !== 'minigame') return;
      this.clearJankenTimers();
      this._jankenLocked = true;
      if (ui.jankenButtons) ui.jankenButtons.forEach((btn) => { btn.disabled = true; });

      // 早出し判定（「ぽん！」／「しょ！」の前に押した場合）
      if (this._jankenPhase !== 'go') {
        this._jankenPhase = 'done';
        AudioFX.play('wrong');
        if (ui.jankenHint) ui.jankenHint.textContent = '「チュー！ 気が早ぇぞ！ 早出しは反則負けだ！」';
        if (ui.jankenResult) {
          ui.jankenResult.textContent = '早出し！ 負け… ダメージ1';
          ui.jankenResult.className = 'janken-result lose';
        }
        if (ui.jankenHandBoxes[0]) ui.jankenHandBoxes[0].classList.add('is-lose');
        if (ui.jankenHandBoxes[1]) ui.jankenHandBoxes[1].classList.add('is-win');
        this._jankenTimer = setTimeout(() => {
          this._jankenTimer = null;
          if (this.mode !== 'minigame') return;
          const cb = this._miniGameCallback;
          this._miniGameCallback = null;
          if (cb) cb({ won: false });
        }, 1350);
        return;
      }

      this._jankenPhase = 'done';
      AudioFX.play('select');

      const jankenSlices = [
        { x: 50,  y: 0, w: 91,  h: 148 }, // グー
        { x: 239, y: 0, w: 85,  h: 148 }, // チョキ
        { x: 406, y: 0, w: 120, h: 148 }, // パー
      ];
      const makeHandHtml = (idx) => {
        const s = jankenSlices[idx];
        return `<svg viewBox="${s.x} ${s.y} ${s.w} ${s.h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><image href="assets/item/janken.png" width="563" height="148"/></svg>`;
      };
      const hands = [
        { icon: makeHandHtml(0), label: 'グー' },
        { icon: makeHandHtml(1), label: 'チョキ' },
        { icon: makeHandHtml(2), label: 'パー' },
      ];
      const bossHand = Math.floor(Math.random() * 3);
      const outcome = (playerHand - bossHand + 3) % 3; // 0:あいこ, 1:負け, 2:勝ち

      if (ui.jankenPlayerHand) ui.jankenPlayerHand.innerHTML = hands[playerHand].icon;
      if (ui.jankenPlayerText) ui.jankenPlayerText.textContent = hands[playerHand].label;
      if (ui.jankenBossHand) ui.jankenBossHand.innerHTML = hands[bossHand].icon;
      if (ui.jankenBossText) ui.jankenBossText.textContent = hands[bossHand].label;

      if (outcome === 0) {
        AudioFX.play('jump');
        if (ui.jankenHint) ui.jankenHint.textContent = '「チューッ！ あいこか！ 次は「しょ！」で出せ！」';
        if (ui.jankenResult) {
          ui.jankenResult.textContent = 'あいこ！ もういっかい！';
          ui.jankenResult.className = 'janken-result draw';
        }
        this._jankenTimer = setTimeout(() => {
          this._jankenTimer = null;
          if (this.mode !== 'minigame') return;
          this.runJankenChant(true);
        }, 900);
        return;
      }

      const won = outcome === 2;
      if (won) {
        AudioFX.play('correct');
        if (ui.jankenHint) ui.jankenHint.textContent = '「ぐぬぬ…チュー！ やられたぞ！」';
        if (ui.jankenResult) {
          ui.jankenResult.textContent = 'かち！！ 報酬ゲット！';
          ui.jankenResult.className = 'janken-result win';
        }
        if (ui.jankenHandBoxes[0]) ui.jankenHandBoxes[0].classList.add('is-win');
        if (ui.jankenHandBoxes[1]) ui.jankenHandBoxes[1].classList.add('is-lose');
      } else {
        AudioFX.play('wrong');
        if (ui.jankenHint) ui.jankenHint.textContent = '「チューハハ！ わしの勝ちだ！」';
        if (ui.jankenResult) {
          ui.jankenResult.textContent = 'まけ… ダメージ1';
          ui.jankenResult.className = 'janken-result lose';
        }
        if (ui.jankenHandBoxes[0]) ui.jankenHandBoxes[0].classList.add('is-lose');
        if (ui.jankenHandBoxes[1]) ui.jankenHandBoxes[1].classList.add('is-win');
      }

      this._jankenTimer = setTimeout(() => {
        this._jankenTimer = null;
        if (this.mode !== 'minigame') return;
        const cb = this._miniGameCallback;
        this._miniGameCallback = null;
        if (cb) cb({ won });
      }, 1250);
    },

    enterQuizBattle() {
      this.stopCutinTyping();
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
      this.quiz.speedCombo = 0;
      if (ui.quizComboFx) ui.quizComboFx.classList.add('hidden');

      if (ui.battlePlayerName) {
        ui.battlePlayerName.textContent = CONFIG.CHARACTERS[this.selectedChar].name;
      }
      this.setMode('quiz_battle');
      this.renderQuizQuestion();
      this.renderBattleArena();
    },

    selectQuizChoice(idx) {
      if (this.quiz.selectedIdx !== idx) {
        AudioFX.play('cursor');
      }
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
      const pLunge = qz.playerAttackAnim > 0 ? Math.sin((qz.playerAttackAnim / 0.6) * Math.PI) * 78 : 0;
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
          attackProgress: qz.playerAttackAnim > 0 ? (1 - qz.playerAttackAnim / 0.6) : 0,
          hurting: qz.playerHurtAnim > 0,
          scale: 1.38, time: this.time,
        });
      }

      // 小ボス（右）
      const mb = this.stage.miniBoss;
      if (mb && !mb.defeated) {
        const bLunge = qz.bossAttackAnim > 0 ? -Math.sin((qz.bossAttackAnim / 0.6) * Math.PI) * 78 : 0;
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
        const elapsed = Math.max(0, this.quiz.timeLimit - this.quiz.timeLeft);
        const speedRatio = Math.max(0, Math.min(1, this.quiz.timeLeft / this.quiz.timeLimit));
        const basePts = 150;
        const speedBonus = Math.round(speedRatio * 200);
        let comboBonus = 0;
        if (elapsed <= 3.0) {
          this.quiz.speedCombo = (this.quiz.speedCombo || 0) + 1;
          comboBonus = 100 * this.quiz.speedCombo;
        } else {
          this.quiz.speedCombo = 0;
        }
        const totalPts = basePts + speedBonus + comboBonus;
        this.score += totalPts;

        mb.hp = Math.max(0, mb.hp - 1);
        this.quiz.playerAttackAnim = 0.6;
        this.quiz.bossHitAnim = 0.35;
        this.quiz.arenaShake = 0.16;
        this.spawnBattleParticles(350, 56, '#ffe28a', this.quiz.speedCombo > 0 ? 24 : 16, this.quiz.speedCombo > 0 ? 135 : 110);
        if (this.quiz.speedCombo > 0) {
          this.spawnBattleParticles(240, 52, '#7dd3fc', 16, 120);
          if (ui.quizComboFx && ui.quizComboCount && ui.quizComboBonus) {
            ui.quizComboCount.textContent = `⚡ ${this.quiz.speedCombo} COMBO! (${elapsed.toFixed(1)}s)`;
            ui.quizComboBonus.textContent = `+${totalPts} PTS`;
            ui.quizComboFx.classList.remove('hidden', 'is-pop');
            void ui.quizComboFx.offsetWidth;
            ui.quizComboFx.classList.add('is-pop');
          }
          AudioFX.tone(880 + this.quiz.speedCombo * 90, 1240 + this.quiz.speedCombo * 90, 0.12, 'triangle', 0.06, 0.06);
        } else if (ui.quizComboFx) {
          ui.quizComboFx.classList.add('hidden');
        }
        this.updateBattleHUD();
        ui.quizFeedback.textContent = this.quiz.speedCombo > 0
          ? `〇 せいかい！ +${totalPts} (速さ+${speedBonus} / ⚡${this.quiz.speedCombo}コンボ+${comboBonus})`
          : `〇 せいかい！ +${totalPts} (速さボーナス+${speedBonus})`;
        if (q.speakText) AudioFX.speakEnglish(q.speakText);
      } else {
        this.quiz.speedCombo = 0;
        if (ui.quizComboFx) ui.quizComboFx.classList.add('hidden');
        AudioFX.play('wrong');
        p.hp = Math.max(0, p.hp - 1);
        this.stageDamage = (this.stageDamage || 0) + 1;
        this.quiz.bossAttackAnim = 0.6;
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
          if (!this.miniBossLostStages) this.miniBossLostStages = {};
          this.miniBossLostStages[this.stage.id] = true;
          mb.hp = mb.maxHp;
          AudioFX.stopSpeech();
          this.setMode('playing');
          this.loseLifeOrGameOver();
          return;
        }

        this.quiz.qIndex += 1;
        if (this.quiz.qIndex >= this.quiz.questions.length) {
          // 5問終了＆ライフ1以上 → 小ボス撃破！50%/50%で回復ハートかボーナスコインをドロップして続行
          mb.defeated = true;
          this.stageDefeated = (this.stageDefeated || 0) + 1;
          this.score += 1000;
          AudioFX.stopSpeech();
          AudioFX.play('clear');
          this.quiz.arenaShake = 0.28;
          this.spawnBattleParticles(350, 54, '#ffe066', 24, 140);
          const dropKind = Math.random() < 0.5 ? 'heal' : 'coin';
          const dropLabel = dropKind === 'heal' ? '回復ハート' : 'ボーナスコイン';
          ui.quizFeedback.textContent = `★ ${mb.name} 撃破！ ${dropLabel}！`;
          ui.quizQuestion.textContent = '勝利！ 先へ進もう！';

          this.quiz.timerId = setTimeout(() => {
            this.quiz.timerId = null;
            this.showDefeatCutin(mb, () => {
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
              // 撃破後は小ボスの足場に着地した安全な状態でリスタート（穴への落下防止）
              const safeLeft = (typeof mb.groundLeft === 'number' ? mb.groundLeft : 0) + 12;
              const safeRight = (typeof mb.groundRight === 'number' ? mb.groundRight : this.stage.width) - p.w - 12;
              const desiredX = mb.x - p.w - 28;
              const clampedX = safeRight >= safeLeft
                ? Math.max(safeLeft, Math.min(safeRight, desiredX))
                : Math.max(0, mb.x - p.w - 16);
              p.x = clampedX;
              p.y = mb.groundY - p.h;
              p.vx = 0;
              p.vy = 0;
              p.grounded = true;
              p.coyoteTimer = 0;
              p.jumpBufferTimer = 0;
              this.camera.x = Math.max(0, Math.min(this.stage.width - CONFIG.VIRTUAL_WIDTH, p.x - CONFIG.VIRTUAL_WIDTH / 2));
              mb.defeatTimer = 1.6;
              this.setMode('playing');
              this.goArrowTimer = 3.0;
              this.spawnPopup(mb.x + mb.w / 2, mb.groundY - 38, `${dropLabel}!`, dropKind === 'coin' ? '#ffe066' : '#ff80ab');
            });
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
      const ox = p.x + p.w / 2 + p.facing * 10;
      const oy = p.y + p.h * 0.48;

      // 変身時のキャラ固有攻撃
      if (p.isTransformed && p.starTimer > 0) {
        p.meleeHitSet.clear();
        p.activeMeleeWeapon = null;
        if (p.charId === 'girl') {
          // 天響：進行方向に魔法ビーム（貫通）
          p.attackTimer = 0.42;
          p.attackCooldown = 0.48;
          AudioFX.play('item');
          this.spawnParticles(ox, oy, '#60a5fa', 10, 95);
          this.projectiles.push({
            kind: 'beam',
            x: p.x + p.w / 2 + p.facing * 26,
            y: p.y + p.h - 26,
            dir: p.facing,
            vx: 0,
            vy: 0,
            w: 230,
            h: 20,
            damage: 3 + this.getTransformDamageBonus(),
            life: 0.34,
            maxLife: 0.34,
            age: 0,
            hitMap: new Map(),
          });
          return;
        }
        // 壱織：残像が出る高速電撃ダッシュ
        p.dashTimer = 0.28;
        p.dashDir = p.facing;
        p.dashAfterimageCd = 0;
        p.vx = p.facing * 310;
        p.attackTimer = 0.36;
        p.attackCooldown = 0.42;
        AudioFX.play('stick');
        this.spawnParticles(ox, oy, '#ffe033', 10, 120);
        return;
      }

      p.attackTimer = w.duration;
      p.attackCooldown = w.cooldown;
      p.meleeHitSet.clear();

      if (w.type === 'melee' || w.type === 'meleeWide') {
        p.activeMeleeWeapon = w.id;
        p.vx = p.facing * Math.max(Math.abs(p.vx), w.id === 'stick' ? 140 : 105);
        AudioFX.play(w.id);
        this.spawnParticles(ox, oy, w.color, 5, 60);
        return;
      }

      p.activeMeleeWeapon = null;
      if (w.type === 'slingshot') {
        const upg = this.getWeaponUpgrades(w.id);
        const lv = Math.min(3, upg.lv || 0);
        // Lvが上がるほど水平・遠距離・高速になり、Lv2以上でバウンドする
        const speedTable   = [245, 295, 345, 395];
        const vyTable      = [-115, -65, -25, 0];
        const gravityTable = [420, 320, 230, 160];
        const lifeTable    = [1.4, 1.9, 2.4, 2.8];
        const bounceTable  = [0, 0, 2, 3];
        AudioFX.play('slingshot');
        this.spawnParticles(ox, oy, '#facc15', 4, 48);
        this.projectiles.push({
          kind: 'slingshot',
          x: ox,
          y: oy - 3,
          prevY: oy - 3,
          vx: p.facing * speedTable[lv],
          vy: vyTable[lv],
          gravity: gravityTable[lv],
          bouncesLeft: bounceTable[lv],
          w: 7,
          h: 7,
          damage: this.getWeaponDamage(w),
          pierceLeft: upg.pierceLv || 0,
          hitEnemies: new Set(),
          life: lifeTable[lv],
          age: 0,
          hitMap: new Map(),
        });
      }
    },

    updateItems() {
      const p = this.player;
      const itemHeadExt = p.charId === 'girl' ? 24 : 18;
      for (const it of this.stage.items) {
        if (it.collected) continue;
        if (!this.aabb(p.x - 4, p.y - itemHeadExt, p.w + 8, p.h + itemHeadExt + 2, it.x - 8, it.y - 8, 16, 16)) continue;
        it.collected = true;
        if (it.kind === 'weaponA') {
          p.weaponIndex = 1;
          AudioFX.play('item');
          this.spawnHudFlyer(it.x, it.y, 'weaponA');
          this.spawnPopup(it.x, it.y - 8, `${this.getCurrentWeapon().name}!`, '#7cd6ff');
          this.spawnParticles(it.x, it.y, '#7cd6ff', 10, 80);
        } else if (it.kind === 'weaponB') {
          p.weaponIndex = 2;
          AudioFX.play('item');
          this.spawnHudFlyer(it.x, it.y, 'weaponB');
          this.spawnPopup(it.x, it.y - 8, `${this.getCurrentWeapon().name}!`, '#a0ffbf');
          this.spawnParticles(it.x, it.y, '#a0ffbf', 10, 80);
        } else if (it.kind === 'invincible') {
          // 変身演出（フィールド上のキャラがその場で12コマ変身→無敵モード）
          if (this.transformTimerId) { clearTimeout(this.transformTimerId); this.transformTimerId = null; }
          p.vx = 0;
          this.spawnHudFlyer(it.x, it.y, 'invincible');
          if (ui.transformLabel) {
            ui.transformLabel.textContent = p.charId === 'boy' ? 'DOCTOR YELLOW!' : 'STAR MAGIC!';
          }
          AudioFX.play('transform');
          this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, p.charId === 'boy' ? '#ffe066' : '#60a5fa', 22, 130);

          const animKey = p.charId === 'boy' ? 'boyTransformAnim' : 'girlTransformAnim';
          const hasAnim = Assets.has(animKey);
          this.transformAnimTimer = 0;
          this.transformAnimFrameMs = 0.115;
          this.transformAnimDuration = hasAnim ? (12 * this.transformAnimFrameMs + 0.24) : 0.8;
          this.setMode('transform');
          return;
        } else if (it.kind === 'heal') {
          if (p.hp < p.maxHp) { p.hp += 1; this.spawnPopup(it.x, it.y - 8, 'HP+1', '#ff80ab'); }
          else { this.score += 300; this.spawnPopup(it.x, it.y - 8, '+300', '#ff80ab'); }
          this.spawnHudFlyer(it.x, it.y, 'heal');
          AudioFX.play('heal');
          this.spawnParticles(it.x, it.y, '#ff80ab', 10, 75);
        } else if (it.kind === 'oneup') {
          this.lives += 1;
          this.spawnHudFlyer(it.x, it.y, 'oneup');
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
        if (pr.kind === 'beam') {
          pr.x = p.x + p.w / 2 + pr.dir * 26;
          pr.y = p.y + p.h - 26;
        } else if (pr.kind === 'boomerang') {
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
          pr.prevY = pr.y;
          if (pr.gravity) pr.vy += pr.gravity * dt;
          pr.x += pr.vx * dt;
          pr.y += pr.vy * dt;
        }

        const isBeam = pr.kind === 'beam';
        // 光線の見た目はそのまま、足元のネズミ等にも確実に当たるよう当たり判定を下に拡張
        const hitX = isBeam ? (pr.dir === 1 ? p.x + p.w / 2 : pr.x - pr.w) : pr.x - pr.w / 2;
        const hitW = isBeam ? pr.w + 26 : pr.w;
        const hitY = isBeam ? Math.min(pr.y - pr.h / 2, p.y) : pr.y - pr.h / 2;
        const hitH = isBeam ? Math.max(pr.h, (p.y + p.h + 4) - hitY) : pr.h;
        let dead = pr.life <= 0 || (!isBeam && (pr.x < this.camera.x - 40 || pr.x > this.camera.x + CONFIG.VIRTUAL_WIDTH + 60));
        if (!dead && (pr.kind === 'slingshot' || pr.kind === 'marble')) {
          for (const s of this.stage.solids) {
            if (s.kind === 'platform') continue;
            if (this.aabb(hitX, hitY, hitW, hitH, s.x, s.y, s.w, s.h)) {
              if (pr.kind === 'slingshot' && pr.bouncesLeft > 0) {
                pr.bouncesLeft -= 1;
                const prevBottom = (typeof pr.prevY === 'number' ? pr.prevY : pr.y) + pr.h / 2;
                if (pr.vy > 0 && prevBottom <= s.y + 6) {
                  pr.y = s.y - pr.h / 2 - 0.5;
                  pr.vy = -Math.max(130, Math.abs(pr.vy) * 0.78);
                } else if (pr.vy < 0 && (typeof pr.prevY === 'number' ? pr.prevY : pr.y) - pr.h / 2 >= s.y + s.h - 6) {
                  pr.y = s.y + s.h + pr.h / 2 + 0.5;
                  pr.vy = Math.abs(pr.vy) * 0.78;
                } else {
                  pr.vx = -pr.vx;
                  pr.x += pr.vx > 0 ? 3 : -3;
                }
                this.spawnParticles(pr.x, pr.y, '#fde047', 4, 52);
                break;
              }
              this.spawnParticles(pr.x, pr.y, '#e2e8f0', 4, 45);
              dead = true;
              break;
            }
          }
        }
        if (!dead) {
          for (const bw of this.stage.breakables) {
            if (bw.broken) continue;
            if (this.aabb(hitX, hitY, hitW, hitH, bw.x, bw.y, bw.w, bw.h)) {
              this.damageBreakable(bw, pr.damage, this.player.isTransformed);
              if (pr.kind !== 'boomerang' && !isBeam) { dead = true; break; }
            }
          }
        }
        if (!dead) {
          for (const sw of this.stage.switches) {
            if (sw.pressed) continue;
            if (this.aabb(hitX, hitY, pr.w, pr.h, sw.x, sw.y, sw.w, sw.h)) {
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
            if (!this.aabb(hitX, hitY, hitW, hitH, e.x, e.y, e.w, e.h)) continue;
            // 雑魚亀の甲羅ガード中：パチンコの玉をプレイヤーへ跳ね返す（固定ダメージ1）
            if (e.kind === 'turtle' && e.aiState === 'guard' && pr.kind === 'slingshot') {
              AudioFX.play('guard');
              const dx = (p.x + p.w / 2) - (e.x + e.w / 2);
              const dy = (p.y + p.h / 2) - (e.y + e.h / 2);
              const len = Math.max(1, Math.hypot(dx, dy));
              this.enemyProjectiles.push({
                x: pr.x,
                y: pr.y,
                vx: (dx / len) * 240,
                vy: (dy / len) * 240,
                gravity: 0,
                r: 4,
                life: 2.2,
                color: '#facc15',
                kind: 'reflected',
              });
              this.spawnParticles(pr.x, pr.y, '#fde047', 8, 70);
              this.spawnPopup(e.x + e.w / 2, e.y - 8, 'はね返した!', '#fde047');
              dead = true;
              break;
            }
            if (pr.hitEnemies && !isBeam && pr.kind !== 'boomerang') {
              if (pr.hitEnemies.has(e)) continue;
              pr.hitEnemies.add(e);
            } else {
              const lastHit = pr.hitMap.get(e) ?? -99;
              if (pr.age - lastHit < (isBeam ? 0.35 : 0.25)) continue;
              pr.hitMap.set(e, pr.age);
            }
            this.hitEnemy(e, pr.damage, isBeam ? 'star' : 'weapon');
            if (pr.kind !== 'boomerang' && !isBeam) {
              if ((pr.pierceLeft || 0) > 0) {
                pr.pierceLeft -= 1;
              } else {
                dead = true;
                break;
              }
            }
          }
        }
        if (dead) this.projectiles.splice(i, 1);
      }
    },

    updateEnemies(dt, prevBottom, meleeBox) {
      const p = this.player;
      const pcx = p.x + p.w / 2;
      const pcy = p.y + p.h / 2;

      const _baseEnemyDt = dt;
      for (const e of this.stage.enemies) {
        dt = _baseEnemyDt;
        if (!e.alive) {
          if (e.deadTimer > 0) {
            e.deadTimer -= dt;
            if (e.deadLaunch) {
              // 上位武器 Lv2+ 撃破時の一直線ふっとばし（他の敵へ連鎖ダメージ）
              e.x += (e.deadVx || 0) * dt;
              if (Math.random() < 0.6) {
                this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#fde047', 1, 24);
              }
              if (e.deadHitSet) {
                for (const other of this.stage.enemies) {
                  if (other === e || !other.alive || e.deadHitSet.has(other)) continue;
                  if (this.aabb(e.x, e.y, e.w, e.h, other.x, other.y, other.w, other.h)) {
                    e.deadHitSet.add(other);
                    this.hitEnemy(other, e.deadLaunchDamage || 2, 'launch');
                  }
                }
              }
              if (e.x < this.camera.x - 120 || e.x > this.camera.x + CONFIG.VIRTUAL_WIDTH + 120) {
                e.deadTimer = 0;
              }
            } else {
              e.deadVy = (e.deadVy ?? -260) + 780 * dt;
              e.x += (e.deadVx || 0) * dt;
              e.y += e.deadVy * dt;
              if (e.y > CONFIG.VIRTUAL_HEIGHT + 90) e.deadTimer = 0;
            }
          }
          continue;
        }
        if (e.hitFlash > 0) e.hitFlash -= dt;
        if (e.starHitCd > 0) e.starHitCd -= dt;

        // ノックバック中は減速しながら吹き飛び移動（瞬間移動に見えるのを防ぐ）
        if (e.knockTimer > 0) {
          const dur = e.knockDuration || 0.22;
          const ratio = Math.max(0, e.knockTimer / dur);
          const curVx = (e.knockInitVx || 0) * ratio;
          const nextX = e.x + curVx * _baseEnemyDt;
          if (e.knockFreeBounds) {
            const stageMaxX = Math.max(0, (this.stage ? this.stage.width : 5200) - e.w);
            e.x = Math.max(0, Math.min(stageMaxX, nextX));
          } else {
            e.x = Math.max(e.minX, Math.min(e.maxX - e.w, nextX));
          }
          e.knockTimer = Math.max(0, e.knockTimer - _baseEnemyDt);
          if (e.knockTimer <= 0) {
            e.knockInitVx = 0;
            e.knockDuration = 0;
            e.knockFreeBounds = false;
          }
        } else {
        // 代表強化敵は動き1.3倍
        if (e.isRepBoss) dt = _baseEnemyDt * 1.3;
        e.phase += dt * 6;
        const ecx = e.x + e.w / 2;
        const ecy = e.y + e.h / 2;
        const distX = pcx - ecx;
        const absDist = Math.abs(distX);

        if (e.kind === 'mouse') {
          if (e.baseY === undefined) e.baseY = e.y;
          if (e.homeX === undefined) e.homeX = e.x;
          if (e.aiState === 'respawn') {
            e.respawnTimer -= dt;
            if (e.respawnTimer <= 0) {
              const camL = this.camera.x;
              const camR = this.camera.x + CONFIG.VIRTUAL_WIDTH;
              const fromRight = (e.exitDir ?? 1) >= 0;
              e.hidden = false;
              e.aiState = 'returnFromEdge';
              e.x = fromRight ? camR + 24 : camL - e.w - 24;
              e.y = e.baseY;
              e.hopVy = 0;
              e.hopChargeTimer = 0;
              e.returnTargetX = camL + CONFIG.VIRTUAL_WIDTH * 0.5 - e.w * 0.5;
              e.vx = (fromRight ? -1 : 1) * 82;
              e.facing = e.vx >= 0 ? 1 : -1;
            }
            continue;
          }
          const isHopCharging = (e.hopChargeTimer || 0) > 0;
          if (e.aiState === 'flee') {
            e.hopChargeTimer = 0;
            e.vx = (e.fleeDir || 1) * 145;
            e.x += e.vx * dt;
            e.facing = e.vx >= 0 ? 1 : -1;
            if (e.hitFlash <= 0 && (e.x < this.camera.x - 45 || e.x > this.camera.x + CONFIG.VIRTUAL_WIDTH + 45)) {
              // 画面外に逃走：咥えたコインを消失させ、少し後に画面外から再登場
              e.exitDir = e.fleeDir || 1;
              e.hasCoin = false;
              e.hidden = true;
              e.aiState = 'respawn';
              e.respawnTimer = 2.6;
            }
          } else if (e.aiState === 'returnFromEdge') {
            e.hopChargeTimer = 0;
            e.x += e.vx * dt;
            e.facing = e.vx >= 0 ? 1 : -1;
            const targetX = e.returnTargetX ?? (this.camera.x + CONFIG.VIRTUAL_WIDTH * 0.5 - e.w * 0.5);
            const reached = (e.vx < 0 && e.x <= targetX) || (e.vx > 0 && e.x >= targetX);
            if (reached) {
              e.x = targetX;
              e.aiState = 'patrol';
              e.vx = e.facing * 72;
            }
          } else if (isHopCharging) {
            // 小ジャンプ前にいったん少し止まる（予備動作）
            e.hopChargeTimer -= dt;
            if (e.hopChargeTimer <= 0) {
              e.hopChargeTimer = 0;
              e.hopVy = -148;
              this.spawnParticles(e.x + e.w / 2, e.y + e.h, '#e2e8f0', 4, 28);
            }
          } else {
            e.x += e.vx * dt;
            if (e.x <= e.minX && e.vx < 0 && e.x >= e.minX - 12) { e.x = e.minX; e.vx = 72; }
            if (e.x + e.w >= e.maxX && e.vx > 0 && e.x + e.w <= e.maxX + 12) { e.x = e.maxX - e.w; e.vx = -72; }
            e.facing = e.vx >= 0 ? 1 : -1;
            // たまにコインを1枚咥えて逃走（中ボス・ウェーブ戦の敵は回収しない）
            if (!e.boss && !e.isWaveEnemy && !e.hasCoin && e.y >= e.baseY - 1 && Math.random() < 0.03) {
              for (const c of this.stage.coins) {
                if (c.collected) continue;
                if (Math.hypot(c.x - ecx, c.y - ecy) < 22) {
                  c.collected = true;
                  e.hasCoin = true;
                  e.aiState = 'flee';
                  e.fleeDir = (ecx < pcx ? -1 : 1);
                  this.spawnPopup(ecx, e.y - 8, 'コイン!', '#fde047');
                  break;
                }
              }
            }
          }
          // たまに小ジャンプ（発進前に少し立ち止まる）
          e.hopTimer = (e.hopTimer ?? (1.6 + Math.random() * 2.2)) - dt;
          if (e.aiState !== 'flee' && e.aiState !== 'returnFromEdge' && e.hopTimer <= 0 && !(e.hopChargeTimer > 0) && e.y >= e.baseY - 0.5) {
            e.hopChargeTimer = 0.28;
            e.hopTimer = 2.0 + Math.random() * 2.5;
          }
          if (e.hopVy || e.y < e.baseY) {
            e.hopVy = (e.hopVy || 0) + 520 * dt;
            e.y += e.hopVy * dt;
            if (e.y >= e.baseY) { e.y = e.baseY; e.hopVy = 0; }
          }
        } else if (e.kind === 'dog') {
          if (e.baseY === undefined) e.baseY = e.y;
          if (e.backjumpCd > 0) e.backjumpCd = Math.max(0, e.backjumpCd - dt);
          if (this.player.attackTimer <= 0) e.dodgeRollDone = false;

          if (e.aiState === 'backjump') {
            e.x += (e.backjumpVx || 0) * dt;
            if (e.x < e.minX) e.x = e.minX;
            if (e.x + e.w > e.maxX) e.x = e.maxX - e.w;
            e.backjumpVy = (e.backjumpVy || 0) + 520 * dt;
            e.y += e.backjumpVy * dt;
            if (e.y >= e.baseY) {
              e.y = e.baseY;
              e.backjumpVy = 0;
              e.backjumpVx = 0;
              e.aiState = 'patrol';
            }
          } else {
            // プレイヤーの攻撃を低確率でバックジャンプ回避
            const playerFacingDog = (this.player.facing || 1) * (ecx - pcx) > 0;
            if (this.player.attackTimer > 0 && !e.dodgeRollDone && (e.backjumpCd || 0) <= 0 &&
              playerFacingDog && absDist < 72 && Math.abs(pcy - ecy) < 38) {
              e.dodgeRollDone = true;
              if (Math.random() < 0.22) {
                const awayDir = ecx >= pcx ? 1 : -1;
                e.aiState = 'backjump';
                e.backjumpVx = awayDir * 140;
                e.backjumpVy = -142;
                e.facing = -awayDir;
                e.backjumpCd = 3.2 + Math.random() * 1.4;
                this.spawnParticles(ecx, e.y + e.h, '#fde68a', 5, 42);
                this.spawnPopup(ecx, e.y - 8, 'ヒョイ!', '#fde047');
              }
            }
            if (e.aiState !== 'backjump') {
              if (absDist < 120 && absDist > 22 && Math.abs(pcy - ecy) < 34) {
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
            }
          }
        } else if (e.kind === 'tanuki') {
          e.aiTimer -= dt;
          if (e.aiState === 'patrol') {
            e.x += e.vx * dt;
            if (e.x <= e.minX && e.vx < 0 && e.x >= e.minX - 12) { e.x = e.minX; e.vx = 34; }
            if (e.x + e.w >= e.maxX && e.vx > 0 && e.x + e.w <= e.maxX + 12) { e.x = e.maxX - e.w; e.vx = -34; }
            e.facing = e.vx >= 0 ? 1 : -1;
            if (e.aiTimer <= 0 && (!e.isWaveEnemy || (e.x >= e.minX && e.x + e.w <= e.maxX))) {
              if (Math.random() < 0.55) {
                // 煙とともに岩・段ボール・切株・偽コイン・偽ハートに化ける
                e.aiState = 'disguise';
                const kinds = ['rock', 'box', 'stump', 'coin', 'heart'];
                e.disguiseKind = kinds[Math.floor(Math.random() * kinds.length)];
                e.aiTimer = 4.6;
                this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#f1f5f9', 14, 68);
                this.spawnPopup(e.x + e.w / 2, e.y - 8, 'ドロン!', '#e2e8f0');
              } else {
                e.aiState = 'curl'; e.aiTimer = 1.9; e.guardHits = 0;
              }
            }
          } else if (e.aiTimer <= 0) {
            if (e.aiState === 'disguise') {
              this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#f1f5f9', 10, 56);
              e.disguiseKind = null;
            }
            e.aiState = 'patrol'; e.aiTimer = 2.6; e.guardHits = 0;
          }
        } else if (e.kind === 'monkey') {
          if (e.groundY === undefined) e.groundY = e.y;
          e.throwCd = Math.max(0, (e.throwCd || 0) - dt);
          e.aiTimer = (e.aiTimer ?? (1.6 + Math.random() * 1.4)) - dt;
          if (!e.monkeyInit) {
            e.monkeyInit = true;
            // 足場が頭上にあれば最初からぶら下がり振り子でトリッキーに登場
            for (const s of this.stage.solids) {
              if (s.kind === 'platform' && ecx >= s.x + 8 && ecx <= s.x + s.w - 8 && s.y < e.y && e.y - s.y < 140) {
                e.aiState = 'hang';
                e.anchorX = Math.max(s.x + 14, Math.min(s.x + s.w - 14, ecx));
                e.anchorY = s.y + s.h - 2;
                e.swingPhase = Math.random() * Math.PI * 2;
                e.aiTimer = 2.6 + Math.random() * 1.4;
                break;
              }
            }
          }
          if (e.aiState === 'hang') {
            // 手を支点に素早く振り子のようにスイング
            e.swingPhase = (e.swingPhase || 0) + dt * 5.2;
            e.swingAngle = Math.sin(e.swingPhase) * 0.65;
            const armLen = 30;
            // ctx.rotate(swingAngle) で下向きベクトルが (-sin, cos) になるのに合わせてX符号を反転
            e.x = e.anchorX - Math.sin(e.swingAngle) * armLen - e.w / 2;
            e.y = e.anchorY + Math.cos(e.swingAngle) * armLen - e.h / 2;
            e.facing = distX >= 0 ? 1 : -1;
            // ぶら下がり中もトリッキーに小石を投げてくる
            if (e.throwCd <= 0 && absDist < 190) {
              e.throwCd = 2.1;
              const dx = pcx - ecx;
              const dy = pcy - ecy;
              const len = Math.max(1, Math.hypot(dx, dy));
              this.enemyProjectiles.push({
                x: ecx, y: ecy, vx: (dx / len) * 165, vy: (dy / len) * 135 - 40, gravity: 240, r: 3.5, life: 2.2, color: '#94a3b8', kind: 'pebble',
              });
            }
            if (e.aiTimer <= 0) {
              // ワープせず自然に離れて落下して着地
              e.aiState = 'dropFromHang';
              e.vx = Math.cos(e.swingPhase || 0) * 55;
              e.vy = -45;
              e.swingAngle = 0;
            }
          } else if (e.aiState === 'jumpToHang') {
            // 地面から頭上の足場まで滑らかに飛びつく
            e.jumpT = Math.min(1, (e.jumpT || 0) + dt / (e.jumpDur || 0.28));
            const u = e.jumpT;
            const ease = 1 - Math.pow(1 - u, 2);
            const arc = Math.sin(u * Math.PI) * 16;
            e.x = e.jumpStartX + (e.jumpTargetX - e.jumpStartX) * ease;
            e.y = e.jumpStartY + (e.jumpTargetY - e.jumpStartY) * ease - arc;
            e.facing = distX >= 0 ? 1 : -1;
            if (e.jumpT >= 1) {
              e.aiState = 'hang';
              e.swingPhase = e.hangStartPhase || 0;
              e.swingAngle = Math.sin(e.swingPhase) * 0.65;
              e.x = e.jumpTargetX;
              e.y = e.jumpTargetY;
              e.aiTimer = 2.6 + Math.random() * 1.4;
            }
          } else if (e.aiState === 'dropFromHang') {
            // ぶら下がり解除後、重力で地面まで落下して着地
            e.vy = (e.vy || 0) + 680 * dt;
            e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x + (e.vx || 0) * dt));
            e.y += e.vy * dt;
            e.facing = distX >= 0 ? 1 : -1;
            if (e.y >= e.groundY) {
              e.y = e.groundY;
              e.vy = 0;
              e.aiState = 'patrol';
              e.vx = (distX >= 0 ? 1 : -1) * 70;
              e.aiTimer = 2.2 + Math.random() * 1.2;
              this.spawnParticles(e.x + e.w / 2, e.y + e.h, '#d6c1a3', 4, 34);
            }
          } else if (e.aiState === 'throw') {
            e.throwAge = (e.throwAge || 0) + dt;
            e.facing = distX >= 0 ? 1 : -1;
            if (e.throwAge >= 0.16 && !e.didThrow) {
              e.didThrow = true;
              const dx = pcx - ecx;
              const dy = pcy - ecy;
              const len = Math.max(1, Math.hypot(dx, dy));
              this.enemyProjectiles.push({
                x: ecx + e.facing * 8, y: e.y + 6, vx: (dx / len) * 180, vy: (dy / len) * 140 - 45, gravity: 260, r: 3.5, life: 2.2, color: '#94a3b8', kind: 'pebble',
              });
            }
            if (e.throwAge >= 0.48) {
              e.aiState = 'patrol';
              e.throwCd = 2.0 + Math.random() * 0.8;
              e.didThrow = false;
              e.throwAge = 0;
            }
          } else {
            e.y = e.groundY;
            e.swingAngle = 0;
            e.x += e.vx * dt;
            if (e.x <= e.minX && e.vx < 0 && e.x >= e.minX - 12) { e.x = e.minX; e.vx = 68; }
            if (e.x + e.w >= e.maxX && e.vx > 0 && e.x + e.w <= e.maxX + 12) { e.x = e.maxX - e.w; e.vx = -68; }
            e.facing = e.vx >= 0 ? 1 : -1;
            if (e.throwCd <= 0 && absDist < 175 && Math.abs(pcy - ecy) < 70) {
              e.aiState = 'throw';
              e.throwAge = 0;
              e.didThrow = false;
            } else if (e.aiTimer <= 0 && Math.random() < 0.04) {
              // 頭上に足場があればワープせず飛びついてぶら下がりへ移行
              for (const s of this.stage.solids) {
                if (s.kind === 'platform' && ecx >= s.x + 8 && ecx <= s.x + s.w - 8 && s.y < e.y && e.y - s.y < 140) {
                  e.anchorX = Math.max(s.x + 14, Math.min(s.x + s.w - 14, ecx));
                  e.anchorY = s.y + s.h - 2;
                  e.hangStartPhase = (distX >= 0 ? -0.4 : 0.4);
                  const armLen = 30;
                  const startAng = Math.sin(e.hangStartPhase) * 0.65;
                  e.jumpStartX = e.x;
                  e.jumpStartY = e.y;
                  e.jumpTargetX = e.anchorX - Math.sin(startAng) * armLen - e.w / 2;
                  e.jumpTargetY = e.anchorY + Math.cos(startAng) * armLen - e.h / 2;
                  e.jumpT = 0;
                  e.jumpDur = 0.28;
                  e.aiState = 'jumpToHang';
                  this.spawnParticles(e.x + e.w / 2, e.y + e.h, '#d6c1a3', 4, 34);
                  break;
                }
              }
            }
          }
        } else if (e.kind === 'turtle') {
          // 適度な頻度で甲羅ガード（歩行長め3.8〜5.2秒 / ガード短め1.6秒）
          e.aiTimer = (e.aiTimer ?? (3.8 + Math.random() * 1.4)) - dt;
          if (e.aiState === 'guard') {
            e.guardAge = (e.guardAge || 0) + dt;
            if (e.aiTimer <= 0) {
              e.aiState = 'patrol';
              e.aiTimer = 3.8 + Math.random() * 1.4;
              e.guardAge = 0;
            }
          } else {
            e.x += e.vx * dt;
            if (e.x <= e.minX && e.vx < 0 && e.x >= e.minX - 12) { e.x = e.minX; e.vx = 28; }
            if (e.x + e.w >= e.maxX && e.vx > 0 && e.x + e.w <= e.maxX + 12) { e.x = e.maxX - e.w; e.vx = -28; }
            e.facing = e.vx >= 0 ? 1 : -1;
            if (e.aiTimer <= 0 && (!e.isWaveEnemy || (e.x >= e.minX && e.x + e.w <= e.maxX))) {
              e.aiState = 'guard';
              e.aiTimer = 1.6;
              e.guardAge = 0;
            }
          }
        } else if (e.kind === 'wolf') {
          const chasing = absDist < 170 && absDist > 22 && Math.abs(pcy - ecy) < 38;
          const dir = chasing ? (distX >= 0 ? 1 : -1) : (e.vx >= 0 ? 1 : -1);
          e.vx = dir * (chasing ? 64 : 40);
          e.facing = dir;
          e.aiTimer -= dt;
          if (e.grounded && e.aiTimer <= 0) { e.vy = -175; e.grounded = false; e.aiTimer = 1.05; }
          e.vy += 650 * dt;
          e.x += e.vx * dt;
          if (e.x <= e.minX && e.vx < 0) { e.x = e.minX; e.vx = Math.abs(e.vx); e.facing = 1; }
          if (e.x + e.w >= e.maxX && e.vx > 0) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); e.facing = -1; }
          e.y += e.vy * dt;
          if (e.y >= e.homeY - e.h) { e.y = e.homeY - e.h; e.vy = 0; e.grounded = true; }
        } else if (e.kind === 'lastBoss1') {
          // ラストボス1：サイバー博士（エレクトリックバースト／サイバークロースワイプ）
          e.aiTimer = (e.aiTimer ?? 1.4) - dt;
          if (e.aiState === 'attack1') {
            e.attackAge = (e.attackAge || 0) + dt;
            if (e.attackAge >= 0.36 && !e.didAttack) {
              e.didAttack = true;
              AudioFX.play('slingshot');
              this.enemyProjectiles.push({
                x: e.x + e.w / 2 + e.facing * 20,
                y: e.y + e.h * 0.45,
                vx: e.facing * 200,
                vy: 0,
                gravity: 0,
                r: 6,
                life: 3.0,
                color: '#34d399',
                kind: 'electricOrb',
              });
              this.spawnParticles(e.x + e.w / 2 + e.facing * 22, e.y + e.h * 0.45, '#6ee7b7', 8, 85);
            }
            if (e.attackAge >= 0.72) {
              e.aiState = 'patrol';
              e.attackAge = 0;
              e.didAttack = false;
              e.aiTimer = 1.4 + Math.random() * 0.6;
            }
          } else if (e.aiState === 'attack2') {
            e.attackAge = (e.attackAge || 0) + dt;
            if (e.attackAge >= 0.2 && e.attackAge < 0.56) {
              e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x + e.facing * 175 * dt));
              if (Math.random() < 0.55) {
                this.spawnParticles(e.x + e.w / 2 + e.facing * 12, e.y + e.h * 0.5, '#6ee7b7', 1, 45);
              }
            }
            if (e.attackAge >= 0.68) {
              e.aiState = 'patrol';
              e.attackAge = 0;
              e.didAttack = false;
              e.aiTimer = 1.5 + Math.random() * 0.6;
            }
          } else {
            e.facing = distX >= 0 ? 1 : -1;
            const moveDir = absDist > 95 ? e.facing : -e.facing * 0.5;
            e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x + moveDir * 48 * dt));
            if (e.aiTimer <= 0) {
              e.attackAge = 0;
              e.didAttack = false;
              e.aiState = (absDist < 120 && Math.random() < 0.55) ? 'attack2' : 'attack1';
            }
          }
        } else if (e.kind === 'lastBoss2') {
          // ラストボス2：マッド博士（フラスコ投擲→毒水たまり／ケミカルバースト）
          e.aiTimer = (e.aiTimer ?? 1.8) - dt;
          if (e.aiState === 'attack1') {
            e.attackAge = (e.attackAge || 0) + dt;
            if (e.attackAge >= 0.34 && !e.didAttack) {
              e.didAttack = true;
              const throwSpeed = Math.max(95, Math.min(200, absDist * 1.2));
              this.enemyProjectiles.push({
                x: e.x + e.w / 2 + e.facing * 14,
                y: e.y + e.h * 0.35,
                vx: e.facing * throwSpeed,
                vy: -195,
                gravity: 480,
                r: 5,
                life: 2.5,
                color: '#c084fc',
                kind: 'chemFlask',
              });
            }
            if (e.attackAge >= 0.72) {
              e.aiState = 'patrol';
              e.attackAge = 0;
              e.didAttack = false;
              e.aiTimer = 1.6 + Math.random() * 0.7;
            }
          } else if (e.aiState === 'attack2') {
            e.attackAge = (e.attackAge || 0) + dt;
            if (e.attackAge >= 0.36 && !e.didAttack) {
              e.didAttack = true;
              AudioFX.play('bearStomp');
              this.triggerShake(0.14, 2.8);
              const groundY = e.y + e.h;
              for (const ox of [-34, 0, 34]) {
                this.enemyProjectiles.push({
                  x: e.x + e.w / 2 + ox,
                  y: groundY,
                  vx: 0, vy: 0, gravity: 0,
                  w: 32, h: 6, r: 16,
                  life: 3.4, maxLife: 3.4,
                  color: '#a855f7', kind: 'poisonPuddle',
                });
              }
              this.spawnParticles(e.x + e.w / 2, groundY - 4, '#c084fc', 14, 95);
            }
            if (e.attackAge >= 0.76) {
              e.aiState = 'patrol';
              e.attackAge = 0;
              e.didAttack = false;
              e.aiTimer = 2.0 + Math.random() * 0.7;
            }
          } else {
            e.facing = distX >= 0 ? 1 : -1;
            const moveDir = absDist < 90 ? -e.facing : (absDist > 180 ? e.facing : 0);
            e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x + moveDir * 40 * dt));
            if (e.aiTimer <= 0) {
              e.attackAge = 0;
              e.didAttack = false;
              e.aiState = (absDist < 110 && Math.random() < 0.5) ? 'attack2' : 'attack1';
            }
          }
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
            if (Math.random() < 0.45) this.spawnParticles(e.x + (e.facing === 1 ? 0 : e.w), e.y + e.h - 2, '#d8c3a5', 1, 32);
            if (e.aiTimer <= 0) { e.aiState = 'charge'; e.vx = e.facing * 290; e.aiTimer = 0.85; }
          } else {
            e.x += e.vx * dt;
            // ダッシュ軌跡に延焼エフェクトを残す
            e.fireTrailTimer = (e.fireTrailTimer || 0) - dt;
            if (e.fireTrailTimer <= 0) {
              e.fireTrailTimer = 0.085;
              this.enemyProjectiles.push({
                x: e.x + e.w / 2, y: e.y + e.h, vx: 0, vy: 0, gravity: 0,
                w: 16, h: 11, r: 8, life: 2.2, maxLife: 2.2,
                color: '#fb923c', kind: 'fireTrail',
              });
            }
            if (Math.random() < 0.7) {
              this.spawnParticles(e.x + (e.facing === 1 ? 0 : e.w), e.y + e.h - 2, Math.random() < 0.6 ? '#fb923c' : '#fde047', 1, 42);
            }
            if (e.x <= e.minX || e.x + e.w >= e.maxX || e.aiTimer <= 0) {
              e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x));
              e.aiState = 'patrol'; e.vx = -e.facing * 30; e.aiTimer = 1.6;
              e.fireTrailTimer = 0;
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
              // 両方向に地面を隆起させて衝撃波攻撃
              const waveCount = e.boss ? 5 : 3;
              const groundY = e.y + e.h;
              const stageMaxX = this.stage ? this.stage.width : 5200;
              for (const dir of [-1, 1]) {
                for (let k = 0; k < waveCount; k++) {
                  const sx = e.x + e.w / 2 + dir * (24 + k * 24);
                  if (sx < 8 || sx > stageMaxX - 8) continue;
                  this.enemyProjectiles.push({
                    x: sx, y: groundY, vx: 0, vy: 0, gravity: 0,
                    w: e.boss ? 20 : 16, maxH: e.boss ? 28 : 20, curH: 0,
                    delay: k * 0.08, elapsed: 0, life: k * 0.08 + 0.65,
                    r: 9, color: e.boss ? '#d97706' : '#a16207',
                    kind: 'groundSpike', isBoss: !!e.boss,
                  });
                }
              }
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
          if (e.aiState === 'respawn') {
            e.respawnTimer -= dt;
            if (e.respawnTimer <= 0) {
              const camL = this.camera.x;
              const camR = this.camera.x + CONFIG.VIRTUAL_WIDTH;
              const fromRight = (e.exitDir ?? 1) >= 0;
              e.hidden = false;
              e.aiState = 'returnFromEdge';
              e.x = fromRight ? camR + 24 : camL - e.w - 24;
              e.y = e.homeY;
              e.returnTargetX = camL + CONFIG.VIRTUAL_WIDTH * 0.5 - e.w * 0.5;
              e.vx = (fromRight ? -1 : 1) * 85;
              e.vy = 0;
              e.facing = e.vx >= 0 ? 1 : -1;
            }
            continue;
          }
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
            // たまに地面のコインを集めに行く（中ボス・ウェーブ戦の敵は回収しない）
            if (!e.boss && !e.isWaveEnemy && !e.targetCoin && Math.random() < 0.015) {
              for (const c of this.stage.coins) {
                if (c.collected) continue;
                if (Math.abs(c.x - ecx) < 150 && c.y > e.homeY + 20) {
                  e.aiState = 'fetchCoin';
                  e.targetCoin = c;
                  break;
                }
              }
            }
            // 真下にいるときはフン/羽弾を落とす！
            if (e.aiState === 'patrol' && e.dropCd <= 0 && absDist < 42 && pcy > ecy + 24) {
              e.dropCd = 2.0;
              this.enemyProjectiles.push({
                x: ecx, y: e.y + e.h, vx: (distX >= 0 ? 1 : -1) * 18, vy: 55, gravity: 340, r: 3, life: 2.0, color: '#e2e8f0', kind: 'poop',
              });
            }
            if (e.aiState === 'patrol' && absDist < 120 && e.aiTimer <= 0 && pcy > ecy + 20) {
              e.aiState = 'dive';
              const dx = pcx - ecx;
              const dy = pcy - ecy;
              const len = Math.max(1, Math.hypot(dx, dy));
              e.vx = (dx / len) * 145;
              e.vy = (dy / len) * 145;
              e.facing = e.vx >= 0 ? 1 : -1;
            }
          } else if (e.aiState === 'fetchCoin') {
            const c = e.targetCoin;
            if (!c || c.collected) {
              e.targetCoin = null;
              e.aiState = 'return';
            } else {
              const dx = c.x - ecx;
              const dy = c.y - ecy;
              const len = Math.max(1, Math.hypot(dx, dy));
              e.vx = (dx / len) * 135;
              e.vy = (dy / len) * 135;
              e.x += e.vx * dt;
              e.y += e.vy * dt;
              e.facing = e.vx >= 0 ? 1 : -1;
              if (len < 16) {
                c.collected = true;
                e.crowCoins = (e.crowCoins || 0) + 1;
                e.targetCoin = null;
                e.aiState = 'flee';
                e.fleeDir = (ecx < pcx ? -1 : 1);
                this.spawnParticles(c.x, c.y, '#fde047', 6, 55);
              }
            }
          } else if (e.aiState === 'flee') {
            e.vx = (e.fleeDir || 1) * 145;
            e.vy = -52;
            e.x += e.vx * dt;
            e.y += e.vy * dt;
            e.facing = e.vx >= 0 ? 1 : -1;
            if (e.hitFlash <= 0 && (e.x < this.camera.x - 45 || e.x > this.camera.x + CONFIG.VIRTUAL_WIDTH + 45 || e.y < -40)) {
              // 画面外に逃走：運んだコインを消失させ、少し後に画面外から中央へ戻る
              e.exitDir = e.fleeDir || 1;
              e.crowCoins = 0;
              e.hidden = true;
              e.aiState = 'respawn';
              e.respawnTimer = 2.6;
            }
          } else if (e.aiState === 'returnFromEdge') {
            e.x += e.vx * dt;
            e.y = e.homeY + Math.sin(e.phase * 0.9) * 5;
            e.facing = e.vx >= 0 ? 1 : -1;
            const targetX = e.returnTargetX ?? (this.camera.x + CONFIG.VIRTUAL_WIDTH * 0.5 - e.w * 0.5);
            const reached = (e.vx < 0 && e.x <= targetX) || (e.vx > 0 && e.x >= targetX);
            if (reached) {
              e.x = targetX;
              e.aiState = 'patrol';
              e.vx = e.facing * 40;
              e.vy = 0;
              e.aiTimer = 2.0;
            }
          } else if (e.aiState === 'dive') {
            e.x += e.vx * dt;
            e.y += e.vy * dt;
            if (e.y > 205 || e.x < e.minX - 40 || e.x > e.maxX + 40) e.aiState = 'return';
          } else {
            e.y -= 78 * dt;
            if (e.y <= e.homeY) { e.y = e.homeY; e.aiState = 'patrol'; e.vx = e.facing * 40; e.vy = 0; e.aiTimer = 2.0; }
          }
        } else if (e.kind === 'itachi') {
          if (e.baseY === undefined) e.baseY = e.y;
          e.aiTimer = (e.aiTimer || 0) - dt;
          if (e.aiState === 'leapWindup') {
            // 飛び掛かり前の素早い溜め
            if (Math.random() < 0.5) this.spawnParticles(e.x + e.w / 2, e.y + e.h - 1, '#e2e8f0', 1, 24);
            if (e.aiTimer <= 0) {
              e.aiState = 'leap';
              const leapSpeed = Math.max(155, Math.min(235, absDist * 2.1));
              e.vx = e.facing * leapSpeed;
              e.vy = -255;
              e.grounded = false;
              this.spawnParticles(e.x + e.w / 2, e.y + e.h, '#fde68a', 6, 60);
            }
          } else if (e.aiState === 'leap') {
            e.vy += 760 * dt;
            e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x + e.vx * dt));
            e.y += e.vy * dt;
            if (Math.random() < 0.45) this.spawnParticles(e.x + e.w / 2, e.y + e.h * 0.6, '#f8fafc', 1, 18);
            if (e.y >= e.baseY) {
              e.y = e.baseY;
              e.vy = 0;
              e.grounded = true;
              e.aiState = 'patrol';
              e.vx = e.facing * 60;
              e.aiTimer = 1.35;
              this.spawnParticles(e.x + e.w / 2, e.y + e.h, '#d6c1a3', 5, 42);
            }
          } else {
            e.x += e.vx * dt;
            if (e.x <= e.minX && e.vx < 0 && e.x >= e.minX - 12) { e.x = e.minX; e.vx = Math.abs(e.vx); }
            if (e.x + e.w >= e.maxX && e.vx > 0 && e.x + e.w <= e.maxX + 12) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
            e.facing = e.vx >= 0 ? 1 : -1;
            if (absDist < 170 && absDist > 26 && Math.abs(pcy - ecy) < 64 && e.aiTimer <= 0) {
              e.aiState = 'leapWindup';
              e.facing = distX >= 0 ? 1 : -1;
              e.aiTimer = 0.22;
            }
          }
        } else if (e.kind === 'sika') {
          e.aiTimer -= dt;
          if (e.aiState === 'patrol') {
            e.x += e.vx * dt;
            if (e.x <= e.minX) { e.x = e.minX; e.vx = 42; }
            if (e.x + e.w >= e.maxX) { e.x = e.maxX - e.w; e.vx = -42; }
            e.facing = e.vx >= 0 ? 1 : -1;
            if (absDist < 150 && Math.abs(pcy - ecy) < 64 && e.aiTimer <= 0) {
              e.aiState = 'windup'; e.facing = distX >= 0 ? 1 : -1; e.aiTimer = 0.45;
            }
          } else if (e.aiState === 'windup') {
            if (e.aiTimer <= 0) { e.aiState = 'charge'; e.vx = e.facing * 142; e.aiTimer = 0.8; }
          } else {
            e.x += e.vx * dt;
            if (e.x <= e.minX || e.x + e.w >= e.maxX || e.aiTimer <= 0) {
              e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x));
              e.aiState = 'patrol'; e.vx = -e.facing * 42; e.aiTimer = 1.5;
            }
          }
        } else if (e.kind === 'snake') {
          e.aiTimer -= dt;
          if (e.aiState === 'patrol') {
            e.x += e.vx * dt;
            if (e.x <= e.minX) { e.x = e.minX; e.vx = 36; }
            if (e.x + e.w >= e.maxX) { e.x = e.maxX - e.w; e.vx = -36; }
            e.facing = e.vx >= 0 ? 1 : -1;
            if (absDist < 135 && Math.abs(pcy - ecy) < 58 && e.aiTimer <= 0) {
              e.aiState = 'windup'; e.facing = distX >= 0 ? 1 : -1; e.aiTimer = 0.55;
            }
          } else if (e.aiState === 'windup') {
            if (Math.random() < 0.35) this.spawnParticles(e.x + (e.facing === 1 ? e.w : 0), e.y + e.h * 0.45, '#a855f7', 1, 22);
            if (e.aiTimer <= 0) {
              // 毒弾を放物線で吐き出す（着弾すると毒の水たまりに変化）
              const spitSpeed = Math.max(85, Math.min(165, absDist * 1.35));
              this.enemyProjectiles.push({
                x: e.x + (e.facing === 1 ? e.w - 2 : 2),
                y: e.y + e.h * 0.4,
                vx: e.facing * spitSpeed,
                vy: -135,
                gravity: 460,
                r: 4,
                life: 2.0,
                color: '#a855f7',
                kind: 'poisonGlob',
              });
              e.aiState = 'lunge'; e.vx = e.facing * 110; e.aiTimer = 0.45;
            }
          } else {
            e.x += e.vx * dt;
            if (e.x <= e.minX || e.x + e.w >= e.maxX || e.aiTimer <= 0) {
              e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x));
              e.aiState = 'patrol'; e.vx = -e.facing * 36; e.aiTimer = 1.4;
            }
          }
        } else if (e.kind === 'bat') {
          if (e.aiState === 'patrol') {
            e.x += e.vx * dt;
            if (e.x < e.minX && e.vx < 0 && e.x >= e.minX - 60) {
              e.x = e.minX; e.vx = 54;
            } else if (e.x + e.w > e.maxX && e.vx > 0 && e.x <= e.maxX + 60) {
              e.x = e.maxX - e.w; e.vx = -54;
            }
            e.y = e.homeY + Math.sin(e.phase * 1.6) * 14;
            e.facing = e.vx >= 0 ? 1 : -1;
            e.aiTimer -= dt;
            if (absDist < 135 && e.aiTimer <= 0 && pcy > ecy + 14) {
              e.aiState = 'dive';
              const dx = pcx - ecx;
              const dy = pcy - ecy;
              const len = Math.max(1, Math.hypot(dx, dy));
              e.vx = (dx / len) * 138;
              e.vy = (dy / len) * 138;
              e.facing = e.vx >= 0 ? 1 : -1;
            }
          } else if (e.aiState === 'dive') {
            e.x += e.vx * dt;
            e.y += e.vy * dt;
            if (e.y > 205 || e.x < e.minX - 40 || e.x > e.maxX + 40) e.aiState = 'return';
          } else {
            e.y -= 86 * dt;
            if (e.y <= e.homeY) { e.y = e.homeY; e.aiState = 'patrol'; e.vx = e.facing * 54; e.vy = 0; e.aiTimer = 1.7; }
          }
        }
        }

        dt = _baseEnemyDt;
        if (e.isWaveEnemy && this.activeArena) {
          // ウェーブ戦の敵が画面外に詰まるのを完全防止（常にアリーナ内へ誘導）
          if (e.x < this.activeArena.leftX + 4) {
            e.vx = Math.abs(e.vx) || 64;
            e.x += e.vx * dt;
            e.facing = 1;
          } else if (e.x + e.w > this.activeArena.rightX - 4) {
            e.vx = -(Math.abs(e.vx) || 64);
            e.x += e.vx * dt;
            e.facing = -1;
          }
        }

        if (meleeBox && !p.meleeHitSet.has(e) && this.aabb(meleeBox.x, meleeBox.y, meleeBox.w, meleeBox.h, e.x, e.y, e.w, e.h)) {
          p.meleeHitSet.add(e);
          const dmg = p.isTransformed ? (5 + this.getTransformDamageBonus()) : this.getWeaponDamage(this.getCurrentWeapon());
          this.hitEnemy(e, dmg, p.isTransformed ? 'star' : 'weapon');
          if (!e.alive) continue;
        }

        if (this.aabb(p.x, p.y, p.w, p.h, e.x, e.y, e.w, e.h)) {
          if (p.starTimer > 0) {
            // 変身時：壱織のダッシュ攻撃中は大ダメージ(5)、通常の体当たりはダメージ1固定＋ノックバック
            if (!(e.starHitCd > 0)) {
              const isBoyDashAttack = p.charId === 'boy' && p.dashTimer > 0;
              e.starHitCd = isBoyDashAttack ? 0.32 : 0.45;
              const pushDir = (e.x + e.w / 2) >= (p.x + p.w / 2) ? 1 : -1;
              if (!e.flying) e.vy = isBoyDashAttack ? -150 : -120;
              e.vx = pushDir * (isBoyDashAttack ? 150 : 110);
              this.spawnParticles(
                e.x + e.w / 2,
                e.y + e.h / 2,
                isBoyDashAttack ? '#7ae7ff' : (p.charId === 'boy' ? '#ffe033' : '#60a5fa'),
                isBoyDashAttack ? 14 : 8,
                isBoyDashAttack ? 130 : 95
              );
              this.hitEnemy(e, isBoyDashAttack ? 5 : 1, 'star');
            }
          } else if (e.kind === 'sika' || e.kind === 'bear' || e.kind === 'bossBear') {
            // シカ・熊は踏んだ時もプレイヤーにダメージ
            this.damagePlayer();
          } else if (
            (!p.grounded && p.vy > 0) ||
            (p.vy >= -25 && (
              prevBottom <= e.y + Math.max(16, e.h * 0.65) ||
              (p.vy > 40 && p.y + p.h <= e.y + e.h * 0.85)
            ))
          ) {
            p.vy = CONFIG.PHYSICS.STOMP_BOUNCE_VELOCITY;
            p.grounded = false;
            p.coyoteTimer = 0;
            this.hitEnemy(e, 2, 'stomp');
          } else {
            if (e.kind === 'tanuki' && e.aiState === 'disguise' && (e.disguiseKind === 'coin' || e.disguiseKind === 'heart')) {
              e.aiState = 'patrol';
              e.disguiseKind = null;
              e.aiTimer = 3.0;
              this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#f1f5f9', 14, 72);
              this.spawnPopup(e.x + e.w / 2, e.y - 8, 'ニセモノ!', '#fb7185');
            }
            this.damagePlayer();
          }
        }
      }
    },

    applyEnemyKnockback(enemy, pushDir, pushDist, duration) {
      if (!enemy || !pushDist) return;
      const wasOutsidePatrol = enemy.x < enemy.minX || enemy.x + enemy.w > enemy.maxX;
      const freeMoveState = enemy.aiState === 'flee' || enemy.aiState === 'returnFromEdge' || enemy.aiState === 'fetchCoin' || enemy.aiState === 'dive';
      enemy.knockFreeBounds = !enemy.isWaveEnemy && (wasOutsidePatrol || freeMoveState);
      const dur = duration ?? Math.max(0.16, Math.min(0.32, 0.14 + pushDist * 0.003));
      enemy.knockInitVx = pushDir * ((2 * pushDist) / dur);
      enemy.knockTimer = dur;
      enemy.knockDuration = dur;
    },

    hitEnemy(enemy, damage, method) {
      if (!enemy.alive || enemy.hidden) return;
      if (enemy.kind === 'dog' && enemy.aiState === 'backjump' && method === 'weapon' && enemy.y < (enemy.baseY ?? enemy.y) - 3) {
        return;
      }
      if (enemy.kind === 'tanuki' && enemy.aiState === 'disguise') {
        enemy.aiState = 'patrol';
        enemy.disguiseKind = null;
        enemy.aiTimer = 3.0;
        this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#f1f5f9', 14, 70);
        this.spawnPopup(enemy.x + enemy.w / 2, enemy.y - 8, '正体バレた!', '#fde047');
      }
      if (enemy.kind === 'tanuki' && enemy.aiState === 'curl' && method !== 'star') {
        const pushDir = this.player.x < enemy.x ? 1 : -1;
        enemy.guardHits = (enemy.guardHits || 0) + 1;
        enemy.hitFlash = 0.10;
        if (enemy.guardHits === 1) {
          this.applyEnemyKnockback(enemy, pushDir, 8);
          AudioFX.play('guard');
          this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#d8e4ff', 4, 55);
          this.spawnPopup(enemy.x + enemy.w / 2, enemy.y - 4, 'GUARD', '#b8d4ff');
        } else if (enemy.guardHits === 2) {
          this.applyEnemyKnockback(enemy, pushDir, 18);
          AudioFX.play('guard');
          this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#93c5fd', 7, 75);
          this.spawnPopup(enemy.x + enemy.w / 2, enemy.y - 4, 'GUARD!', '#ffe066');
        } else {
          // 3発目でガード解除！
          enemy.aiState = 'patrol';
          enemy.aiTimer = 2.6;
          enemy.guardHits = 0;
          this.applyEnemyKnockback(enemy, pushDir, 24);
          this.hitstopTimer = Math.max(this.hitstopTimer, 0.06);
          AudioFX.play('enemyHit');
          this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#fde047', 12, 100);
          this.spawnPopup(enemy.x + enemy.w / 2, enemy.y - 6, 'BREAK!', '#ff80ab');
        }
        return;
      }
      enemy.hp -= damage;
      enemy.hitFlash = 0.14;
      // 武器・変身ヒット時のノックバック（武器種とLvで強化）
      if (!enemy.boss && (method === 'weapon' || method === 'star' || method === 'launch')) {
        const pushDir = this.player.x < enemy.x ? 1 : -1;
        let pushDist = method === 'star' ? 14 : (method === 'launch' ? 20 : 6);
        if (method === 'weapon') {
          const wDef = this.getCurrentWeapon();
          const wId = wDef ? wDef.id : '';
          const wLv = Math.min(3, this.getWeaponUpgrades(wId).lv || 0);
          if (wId === 'stick' || wId === 'ribbon') {
            pushDist = [6, 14, 24, 36][wLv];
          } else if (wId === 'colorbat' || wId === 'harisen') {
            pushDist = [16, 28, 42, 58][wLv];
          }
        }
        this.applyEnemyKnockback(enemy, pushDir, pushDist);
      }
      const style = (method === 'star' || method === 'launch') ? 'super' : (damage >= 2 && method === 'weapon' ? 'weapon' : 'normal');
      this.spawnDamagePopup(enemy.x + enemy.w / 2, enemy.y + 4, damage, style);

      if (enemy.hp <= 0) this.defeatEnemy(enemy, method, Math.abs(enemy.hp));
      else {
        if (method === 'weapon') {
          const stopDur = damage >= 2 ? 0.055 : 0.038;
          this.hitstopTimer = Math.max(this.hitstopTimer, stopDur);
        }
        AudioFX.play(method === 'stomp' ? 'stomp' : 'enemyHit');
        this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#ffd1dc', 5, 65);
      }
    },

    defeatEnemy(enemy, method, overkill = 0) {
      enemy.alive = false;
      if (enemy.boss && this.stage) {
        if (!this.defeatedMidBosses) this.defeatedMidBosses = {};
        this.defeatedMidBosses[this.stage.id] = true;
      }
      const awayDir = (enemy.x + enemy.w / 2) >= (this.player.x + this.player.w / 2) ? 1 : -1;
      const wDef = this.getCurrentWeapon();
      const wId = wDef ? wDef.id : '';
      const wLv = this.getWeaponUpgrades(wId).lv || 0;
      // オーバーキル3ポイント以上で発動。上回る数字が大きいほど確率UP（3:35% / 4:50% / 5:65% / 6:80% / 7+:95%）
      const launchChance = overkill >= 3 ? Math.min(0.95, 0.35 + (overkill - 3) * 0.15) : 0;
      const canLaunch = !enemy.boss && method === 'weapon' && (wId === 'colorbat' || wId === 'harisen') && wLv >= 2 && Math.random() < launchChance;
      if (canLaunch) {
        enemy.deadLaunch = true;
        enemy.deadTimer = 1.25;
        enemy.deadVx = awayDir * 360;
        enemy.deadVy = 0;
        enemy.deadHitSet = new Set();
        enemy.deadLaunchDamage = Math.max(2, this.getWeaponDamage(wDef));
        this.spawnPopup(enemy.x + enemy.w / 2, enemy.y - 10, wId === 'colorbat' ? 'ホームラン!' : 'ぶっ飛ばし!', '#fde047');
      } else {
        enemy.deadLaunch = false;
        enemy.deadTimer = 1.6;
        enemy.deadVx = awayDir * 36;
        enemy.deadVy = -260;
      }
      this.stageDefeated = (this.stageDefeated || 0) + 1;
      this.score += enemy.scoreValue;
      // コンボ更新（3秒以内に連続撃破で継続＆コイン出現率・枚数UP）
      if (this.comboTimer > 0) {
        this.comboCount = (this.comboCount || 0) + 1;
      } else {
        this.comboCount = 1;
      }
      this.comboTimer = 3.0;
      this.comboPopAnim = 1.0;
      this.hitstopTimer = enemy.boss ? 0.08 : (canLaunch ? 0.06 : (method === 'star' ? 0.025 : 0.045));
      this.triggerShake(enemy.boss ? 0.28 : (canLaunch ? 0.14 : 0.10), enemy.boss ? 4.8 : (canLaunch ? 3.2 : 2.0));
      AudioFX.play(enemy.boss ? 'clear' : (method === 'stomp' ? 'stomp' : 'enemyDefeat'));
      this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, enemy.boss ? '#ffe082' : '#ff9aa2', enemy.boss ? 24 : 10, enemy.boss ? 130 : 95);
      if (this.comboCount >= 2) {
        const popColor = this.comboCount >= 10 ? '#67e8f9' : (this.comboCount >= 7 ? '#fb7185' : (this.comboCount >= 4 ? '#fb923c' : '#fef08a'));
        this.spawnPopup(enemy.x + enemy.w / 2, enemy.y - 12, `${this.comboCount} COMBO!`, popColor);
      }
      // コンボが続くほどコイン出現率・最低枚数・最大枚数が上昇
      const comboBonus = Math.max(0, this.comboCount - 1);
      const minDrop = comboBonus >= 1 ? Math.min(5, 1 + Math.floor(comboBonus / 2)) : 0;
      const maxDrop = Math.min(12, 5 + comboBonus);
      const dropCount = minDrop + Math.floor(Math.random() * (maxDrop - minDrop + 1)) + (enemy.crowCoins || 0);
      enemy.crowCoins = 0;
      for (let i = 0; i < dropCount; i++) {
        const spread = dropCount === 1 ? 0 : ((i / (dropCount - 1)) * 2 - 1);
        this.stage.coins.push({
          x: enemy.x + enemy.w / 2,
          y: enemy.y + enemy.h * 0.45,
          vx: spread * (68 + Math.random() * 48) + (Math.random() - 0.5) * 34,
          vy: -(155 + Math.random() * 80),
          bounces: 0,
          scattered: true,
          collected: false,
          phase: i * 0.8,
        });
      }
      if (enemy.boss) {
        this.goArrowTimer = 5.0;
        this.spawnPopup(enemy.x + enemy.w / 2, enemy.y - 10, '中ボス撃破! ゴールへ GO >>', '#ffe066');
      }
    },

    loseLifeOrGameOver() {
      if (this.mode === 'dying') return;
      AudioFX.play('playerDead');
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
        // 中間地点未通過 → ステージ最初から（武器リセット＋3カウントダウン）でリスタート
        this.loadStage(this.currentStageIndex, true);
        this.startStageCountdown();
      }
    },

    damagePlayer() {
      const p = this.player;
      if (p.invincibleTimer > 0 || p.starTimer > 0) return;

      p.hp -= 1;
      this.stageDamage = (this.stageDamage || 0) + 1;
      if (p.hp > 0) AudioFX.play('hurt');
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
      // ステージ2（バス）・ステージ3（電車）の定期的な「ガタンゴトン」揺れ演出（揺れ幅は小さめ）
      let rideBumpY = 0;
      if (this.mode === 'playing' && (this.stage.id === 2 || this.stage.id === 3)) {
        const isTrain = this.stage.id === 3;
        const period = isTrain ? 1.8 : 2.6;
        const cycle = this.time % period;
        if (cycle < 0.11) {
          rideBumpY = -Math.sin((cycle / 0.11) * Math.PI) * (isTrain ? 2.0 : 1.5);
        } else if (cycle > 0.19 && cycle < 0.30) {
          rideBumpY = -Math.sin(((cycle - 0.19) / 0.11) * Math.PI) * (isTrain ? 1.5 : 1.1);
        }
      }
      const camY = Math.round(this.camera.y + rideBumpY + (this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeStrength * 2 : 0));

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
      this.renderHudFlyers();

      const showPlayHud = this.mode !== 'title' && this.mode !== 'opening' && this.mode !== 'charSelect' && this.mode !== 'stageSelect' &&
        this.mode !== 'quiz_battle' && this.mode !== 'story' && this.mode !== 'cutin' && this.mode !== 'minigame' &&
        this.mode !== 'quickdraw' && this.mode !== 'shell' && this.mode !== 'whack' &&
        this.mode !== 'spot' && this.mode !== 'flash' && this.mode !== 'compare' &&
        this.mode !== 'mash' && this.mode !== 'ending';
      if (ui.playHud) ui.playHud.classList.toggle('hidden', !showPlayHud);
      if (showPlayHud) {
        this.renderCanvasHUD();
      }
    },

    renderBackground(W, H, camX) {
      // ラストステージ（Stage 11）：1枚絵の秘密研究所背景を部屋全体にフィット描画
      if (this.stage.id === 11 && Assets.has('stage11Far')) {
        const labImg = Assets.images.stage11Far;
        const maxCam = Math.max(1, this.stage.width - W);
        const prog = Math.max(0, Math.min(1, camX / maxCam));
        const drawW = Math.round(W * 1.18);
        const offsetX = -Math.round((drawW - W) * prog);
        ctx.drawImage(labImg, offsetX, 0, drawW, H);
        ctx.fillStyle = 'rgba(10, 14, 28, 0.16)';
        ctx.fillRect(0, 0, W, H);
        return;
      }

      // 全10ステージ共通 多重スクロール（パララックス）背景
      const farKey = `stage${this.stage.id}Far`;
      const midKey = `stage${this.stage.id}Mid`;
      if (Assets.has(farKey)) {
        ctx.imageSmoothingEnabled = false;
        const farImg = Assets.images[farKey];
        const farW = W;
        const autoFarScroll = this.stage.id === 2
          ? this.time * 42
          : (this.stage.id === 3 ? this.time * 88 : 0);
        const farShift = -((Math.round(camX * 0.18 + autoFarScroll) % farW) + farW) % farW;
        for (let x = farShift; x < W; x += farW) {
          ctx.drawImage(farImg, x, 0, farW, H);
        }

        if (Assets.has(midKey)) {
          const midImg = Assets.images[midKey];
          const midW = W;
          const midShift = -((Math.round(camX * 0.50) % midW) + midW) % midW;
          const midY = this.stage.id === 2 ? 0 : -20;
          for (let x = midShift; x < W; x += midW) {
            ctx.drawImage(midImg, x, midY, midW, H);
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
          if (Assets.has('itemBar')) {
            const barImg = Assets.images.itemBar;
            const themeRowMap = {
              meadow: 0, park: 0, garden: 0,
              town: 1, ruins: 1, shrine: 1,
              bus: 2, bus_station: 2, train: 2, bridge: 2, city: 2,
              forest: 3, woods: 3,
              alley: 4, mountain: 4,
              summit: 5, factory: 5, lab: 5,
            };
            const rowIdx = themeRowMap[t] !== undefined ? themeRowMap[t] : ((this.stage.id - 1) % ITEM_SPRITES.bar.rows.length);
            const row = ITEM_SPRITES.bar.rows[rowIdx];
            const drawH = Math.max(s.h + 4, 14);
            const drawY = s.y - 2;
            const capL = ITEM_SPRITES.bar.left;
            const midS = ITEM_SPRITES.bar.mid;
            const capR = ITEM_SPRITES.bar.right;
            const scaleY = drawH / row.h;
            const capLW = Math.min(s.w * 0.45, Math.round(capL.w * scaleY * 0.72));
            const capRW = Math.min(s.w * 0.45, Math.round(capR.w * scaleY * 0.72));
            const midW = Math.max(0, s.w - capLW - capRW);

            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(barImg, capL.x, row.y, capL.w, row.h, s.x, drawY, capLW, drawH);
            if (midW > 0) {
              const tileW = Math.max(8, Math.round(midS.w * scaleY * 0.72));
              let curX = s.x + capLW;
              const endX = s.x + capLW + midW;
              while (curX < endX) {
                const dw = Math.min(tileW, endX - curX);
                const sw = Math.round(midS.w * (dw / tileW));
                ctx.drawImage(barImg, midS.x, row.y, sw, row.h, curX, drawY, dw, drawH);
                curX += dw;
              }
            }
            ctx.drawImage(barImg, capR.x, row.y, capR.w, row.h, s.x + s.w - capRW, drawY, capRW, drawH);
            ctx.restore();
          } else {
            ctx.fillStyle = '#3d281a';
            ctx.fillRect(s.x, s.y, s.w, s.h);
            ctx.fillStyle = pal.plat;
            ctx.fillRect(s.x, s.y, s.w, s.h - 2);
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.fillRect(s.x, s.y, s.w, 2);
          }
        }
      }
    },

    renderProps(camX, W) {
      for (const pr of this.stage.props) {
        if (pr.x < camX - 64 || pr.x > camX + W + 64) continue;
        if (pr.kind === 'busstop') {
          // 影
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(pr.x - 5, pr.y - 2, 14, 3);
          // 台座
          ctx.fillStyle = '#334155';
          ctx.fillRect(pr.x - 3, pr.y - 4, 9, 4);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(pr.x - 2, pr.y - 4, 7, 1);
          // ポール（立体ハイライト）
          ctx.fillStyle = '#475569';
          ctx.fillRect(pr.x, pr.y - 46, 3, 42);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(pr.x, pr.y - 46, 1, 42);
          // 時刻表ボード
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(pr.x - 4, pr.y - 28, 11, 12);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(pr.x - 3, pr.y - 27, 9, 10);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(pr.x - 2, pr.y - 25, 7, 1);
          ctx.fillRect(pr.x - 2, pr.y - 22, 7, 1);
          ctx.fillRect(pr.x - 2, pr.y - 19, 5, 1);
          // 丸看板（外枠＋内円＋帯）
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(pr.x + 1.5, pr.y - 47, 10.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#2563eb';
          ctx.beginPath(); ctx.arc(pr.x + 1.5, pr.y - 47, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#60a5fa';
          ctx.beginPath(); ctx.arc(pr.x + 1.5, pr.y - 47, 9, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(pr.x - 6, pr.y - 50, 15, 6);
          ctx.fillStyle = '#1e3a8a';
          ctx.fillRect(pr.x - 4, pr.y - 48, 11, 2);
        } else if (pr.kind === 'streetlight') {
          ctx.fillStyle = 'rgba(0,0,0,0.20)';
          ctx.fillRect(pr.x - 4, pr.y - 2, 11, 3);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(pr.x - 2, pr.y - 8, 7, 8);
          ctx.fillStyle = '#334155';
          ctx.fillRect(pr.x, pr.y - 54, 3, 46);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(pr.x, pr.y - 54, 1, 46);
          // アーム
          ctx.fillStyle = '#334155';
          ctx.fillRect(pr.x, pr.y - 54, 14, 3);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(pr.x + 1, pr.y - 54, 12, 1);
          // 傘
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(pr.x + 8, pr.y - 52, 9, 3);
          // 光のグラデーション
          const lampGlow = ctx.createRadialGradient(pr.x + 12.5, pr.y - 47, 1, pr.x + 12.5, pr.y - 47, 20);
          lampGlow.addColorStop(0, 'rgba(255, 245, 180, 0.52)');
          lampGlow.addColorStop(0.5, 'rgba(255, 224, 130, 0.18)');
          lampGlow.addColorStop(1, 'rgba(255, 224, 130, 0)');
          ctx.fillStyle = lampGlow;
          ctx.fillRect(pr.x - 8, pr.y - 67, 40, 40);
          ctx.fillStyle = '#fff9d6';
          ctx.fillRect(pr.x + 9, pr.y - 49, 7, 3);
        } else if (pr.kind === 'stationsign') {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(pr.x - 20, pr.y - 2, 40, 3);
          // 支柱
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(pr.x - 16, pr.y - 38, 4, 38);
          ctx.fillRect(pr.x + 12, pr.y - 38, 4, 38);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(pr.x - 15, pr.y - 38, 1, 38);
          ctx.fillRect(pr.x + 13, pr.y - 38, 1, 38);
          // 看板本体
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(pr.x - 22, pr.y - 50, 44, 17);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(pr.x - 21, pr.y - 49, 42, 15);
          ctx.fillStyle = '#16a34a';
          ctx.fillRect(pr.x - 21, pr.y - 39, 42, 5);
          ctx.fillStyle = '#4ade80';
          ctx.fillRect(pr.x - 21, pr.y - 39, 42, 1);
          // 駅名風バー
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(pr.x - 12, pr.y - 46, 24, 3);
          ctx.fillStyle = '#475569';
          ctx.fillRect(pr.x - 7, pr.y - 42, 14, 1);
        } else if (pr.kind === 'house') {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(pr.x - 27, pr.y - 2, 54, 3);
          // 壁面
          ctx.fillStyle = '#2b1d14';
          ctx.fillRect(pr.x - 25, pr.y - 35, 50, 35);
          ctx.fillStyle = '#efe2c6';
          ctx.fillRect(pr.x - 24, pr.y - 34, 48, 33);
          // 下部腰壁
          ctx.fillStyle = '#8b6a50';
          ctx.fillRect(pr.x - 24, pr.y - 10, 48, 9);
          ctx.fillStyle = '#a88365';
          ctx.fillRect(pr.x - 24, pr.y - 10, 48, 1);
          // 屋根（立体縁取り＋ハイライト）
          ctx.fillStyle = '#3b1c16';
          ctx.beginPath(); ctx.moveTo(pr.x - 32, pr.y - 33); ctx.lineTo(pr.x, pr.y - 57); ctx.lineTo(pr.x + 32, pr.y - 33); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#8c3f32';
          ctx.beginPath(); ctx.moveTo(pr.x - 29, pr.y - 34); ctx.lineTo(pr.x, pr.y - 54); ctx.lineTo(pr.x + 29, pr.y - 34); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#b85c4b';
          ctx.beginPath(); ctx.moveTo(pr.x - 26, pr.y - 35); ctx.lineTo(pr.x, pr.y - 52); ctx.lineTo(pr.x - 2, pr.y - 35); ctx.closePath(); ctx.fill();
          // 窓（格子＋明かり）
          ctx.fillStyle = '#3b2416';
          ctx.fillRect(pr.x - 16, pr.y - 26, 13, 12);
          ctx.fillStyle = '#fde68a';
          ctx.fillRect(pr.x - 15, pr.y - 25, 11, 10);
          ctx.fillStyle = '#fffbeb';
          ctx.fillRect(pr.x - 14, pr.y - 24, 3, 4);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(pr.x - 10, pr.y - 25, 1, 10);
          ctx.fillRect(pr.x - 15, pr.y - 20, 11, 1);
          // ドア
          ctx.fillStyle = '#3b2416';
          ctx.fillRect(pr.x + 6, pr.y - 21, 12, 20);
          ctx.fillStyle = '#7c4a28';
          ctx.fillRect(pr.x + 7, pr.y - 20, 10, 19);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(pr.x + 14, pr.y - 11, 2, 2);
        } else if (pr.kind === 'pole') {
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.fillRect(pr.x - 2, pr.y - 2, 9, 3);
          ctx.fillStyle = '#2e2722';
          ctx.fillRect(pr.x, pr.y - 70, 5, 70);
          ctx.fillStyle = '#63564c';
          ctx.fillRect(pr.x + 1, pr.y - 70, 2, 70);
          // 腕木＋碍子
          ctx.fillStyle = '#3a322c';
          ctx.fillRect(pr.x - 11, pr.y - 63, 27, 3);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(pr.x - 9, pr.y - 66, 2, 3);
          ctx.fillRect(pr.x + 12, pr.y - 66, 2, 3);
          ctx.fillStyle = '#1f2937';
          ctx.fillRect(pr.x - 1, pr.y - 54, 7, 10);
        } else if (pr.kind === 'seat') {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(pr.x + 1, pr.y - 2, 70, 3);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(pr.x - 1, pr.y - 16, 74, 15);
          ctx.fillStyle = '#1e3a8a';
          ctx.fillRect(pr.x, pr.y - 15, 72, 13);
          ctx.fillStyle = '#3b82f6';
          ctx.fillRect(pr.x + 2, pr.y - 14, 68, 7);
          ctx.fillStyle = '#93c5fd';
          ctx.fillRect(pr.x + 4, pr.y - 13, 64, 1);
          // クッション区切り
          ctx.fillStyle = '#1e3a8a';
          ctx.fillRect(pr.x + 24, pr.y - 14, 1, 11);
          ctx.fillRect(pr.x + 48, pr.y - 14, 1, 11);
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
        // バネのコイル（アウトライン＋ハイライト）
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sp.x + 6, sp.y + sp.h - 2);
        ctx.lineTo(sp.x + sp.w - 6, sp.y + sp.h - 5);
        ctx.lineTo(sp.x + 6, topY + 5);
        ctx.lineTo(sp.x + sp.w - 6, topY + 3);
        ctx.stroke();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        // 台座（金属プレート＋リベット）
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(sp.x + 1, sp.y + sp.h - 4, sp.w - 2, 4);
        ctx.fillStyle = '#475569';
        ctx.fillRect(sp.x + 2, sp.y + sp.h - 3, sp.w - 4, 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sp.x + 4, sp.y + sp.h - 3, 2, 1);
        ctx.fillRect(sp.x + sp.w - 6, sp.y + sp.h - 3, 2, 1);
        // 上のジャンプ板（縁取り＋立体グラデーション＋ハイライト）
        ctx.fillStyle = '#3b0a1a';
        ctx.fillRect(sp.x - 1, topY - 1, sp.w + 2, 7);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(sp.x, topY, sp.w, 5);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(sp.x + 3, topY, sp.w - 6, 4);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(sp.x + 4, topY, sp.w - 8, 2);
        ctx.fillStyle = '#ffffff';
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
        if (Assets.has('itemSwitch')) {
          const sp = sw.pressed ? ITEM_SPRITES.sw.on : ITEM_SPRITES.sw.off;
          const dw = Math.max(sw.w + 10, 28);
          const dh = Math.round(dw * (sp.h / sp.w));
          const dx = Math.round(sw.x + sw.w / 2 - dw / 2);
          const dy = Math.round(sw.y + sw.h - dh + 1);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(Assets.images.itemSwitch, sp.x, sp.y, sp.w, sp.h, dx, dy, dw, dh);
          ctx.restore();
        } else {
          // ベース台座（立体金属フレーム）
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(sw.x - 3, sw.y + sw.h - 4, sw.w + 6, 6);
          ctx.fillStyle = '#475569';
          ctx.fillRect(sw.x - 2, sw.y + sw.h - 3, sw.w + 4, 4);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(sw.x - 2, sw.y + sw.h - 3, sw.w + 4, 1);
          // ボタン本体（縁取り＋ハイライト）
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(sw.x - 1, sw.y + pressOffset - 1, sw.w + 2, sw.h - pressOffset + 1);
          ctx.fillStyle = sw.pressed ? '#22c55e' : sw.color;
          ctx.fillRect(sw.x, sw.y + pressOffset, sw.w, sw.h - pressOffset - 1);
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fillRect(sw.x + 2, sw.y + pressOffset + 1, sw.w - 4, 2);
        }
        // ラベル
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillText(sw.pressed ? 'ON' : (sw.label || 'SW'), sw.x + sw.w / 2 + 1, sw.y + pressOffset - 2);
        ctx.fillStyle = sw.pressed ? '#bbf7d0' : '#ffffff';
        ctx.fillText(sw.pressed ? 'ON' : (sw.label || 'SW'), sw.x + sw.w / 2, sw.y + pressOffset - 3);
        ctx.textAlign = 'left';
      }

      // シャッター扉
      for (const sh of this.stage.shutters) {
        const currH = Math.round(sh.h * (1 - sh.openProgress));
        if (currH <= 2) continue;
        // 外枠レール＋リベット
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(sh.x - 3, sh.y - 3, sh.w + 6, sh.h + 4);
        ctx.fillStyle = '#334155';
        ctx.fillRect(sh.x - 2, sh.y - 2, sh.w + 4, sh.h + 2);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(sh.x - 2, sh.y - 2, 1, sh.h + 2);
        ctx.fillRect(sh.x + sh.w + 1, sh.y - 2, 1, sh.h + 2);
        // シャッター本体（コルゲート鋼板）
        ctx.fillStyle = '#475569';
        ctx.fillRect(sh.x, sh.y, sh.w, currH);
        for (let y = sh.y + 4; y < sh.y + currH; y += 8) {
          ctx.fillStyle = '#64748b';
          ctx.fillRect(sh.x, y, sh.w, 2);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(sh.x, y + 4, sh.w, 2);
        }
        // スイッチと同色のロック帯＋縁取り
        const bandY = sh.y + Math.max(0, currH - 14);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(sh.x, bandY - 1, sh.w, 12);
        ctx.fillStyle = sh.color;
        ctx.fillRect(sh.x, bandY, sh.w, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(sh.x, bandY, sh.w, 2);
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillText('LOCK', sh.x + sh.w / 2 + 1, sh.y + Math.max(8, currH - 5));
        ctx.fillStyle = '#fff';
        ctx.fillText('LOCK', sh.x + sh.w / 2, sh.y + Math.max(8, currH - 6));
        ctx.textAlign = 'left';
      }
    },

    renderBreakables() {
      const theme = this.stage.theme || 'meadow';
      const useBlock2 = theme === 'forest' || theme === 'woods' || theme === 'mountain' || theme === 'summit' || theme === 'meadow' || theme === 'park';
      for (let bi = 0; bi < this.stage.breakables.length; bi++) {
        const bw = this.stage.breakables[bi];
        if (bw.broken) continue;
        const flash = bw.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0;
        const damaged = bw.hp < bw.maxHp;

        if (useBlock2 && Assets.has('itemBlock2')) {
          const bRow = ((bi + this.stage.id) % 2 === 0) ? 0 : 1; // 0: 岩, 1: 切り株
          bw._isRock = (bRow === 0);
          const bCol = damaged ? (bRow === 0 ? 3 : 2) : (bRow === 0 ? (bi % 2) : ((bi % 3 === 0) ? 1 : 0));
          const cx = ITEM_SPRITES.block2.cols[bCol];
          const ry = ITEM_SPRITES.block2.rows[bRow];
          const drawW = Math.max(bw.w + 6, Math.round(bw.h * (cx.w / ry.h)));
          const drawH = bw.h + 4;
          ctx.save();
          if (flash) ctx.filter = 'brightness(2.2)';
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(Assets.images.itemBlock2, cx.x, ry.y, cx.w, ry.h, bw.x + bw.w / 2 - drawW / 2, bw.y + bw.h - drawH + 7, drawW, drawH);
          ctx.restore();
        } else if (Assets.has('itemBlock1')) {
          bw._isRock = false;
          const bRow = ((bi + this.stage.id) % 2 === 0) ? 1 : 0; // 1: 木箱, 0: ダンボール
          const bCol = damaged ? 2 : (bi % 2 === 0 ? 0 : 3);
          const cx = ITEM_SPRITES.block1.cols[bCol];
          const ry = ITEM_SPRITES.block1.rows[bRow];
          const drawW = bw.w + 6;
          const drawH = bw.h + 4;
          ctx.save();
          if (flash) ctx.filter = 'brightness(2.2)';
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(Assets.images.itemBlock1, cx.x, ry.y, cx.w, ry.h, bw.x + bw.w / 2 - drawW / 2, bw.y + bw.h - drawH, drawW, drawH);
          ctx.restore();
        } else {
          // 外枠
          ctx.fillStyle = '#2b180b';
          ctx.fillRect(bw.x - 1, bw.y - 1, bw.w + 2, bw.h + 2);
          // 木地
          ctx.fillStyle = flash ? '#fff' : '#9c6234';
          ctx.fillRect(bw.x, bw.y, bw.w, bw.h);
          // 木目板
          if (!flash) {
            ctx.fillStyle = '#b47843';
            ctx.fillRect(bw.x + 2, bw.y + 2, bw.w - 4, 3);
            ctx.fillStyle = '#73421e';
            for (let py = bw.y + 7; py < bw.y + bw.h - 2; py += 6) {
              ctx.fillRect(bw.x + 2, py, bw.w - 4, 1);
            }
          }
          // クロス枠＋ハイライト
          ctx.strokeStyle = flash ? '#ffe28a' : '#4a2c16';
          ctx.lineWidth = 2;
          ctx.strokeRect(bw.x + 1, bw.y + 1, bw.w - 2, bw.h - 2);
          ctx.beginPath();
          ctx.moveTo(bw.x + 3, bw.y + 3);
          ctx.lineTo(bw.x + bw.w - 3, bw.y + bw.h - 3);
          ctx.moveTo(bw.x + bw.w - 3, bw.y + 3);
          ctx.lineTo(bw.x + 3, bw.y + bw.h - 3);
          ctx.stroke();
          // 四隅の鉄鋲
          if (!flash) {
            ctx.fillStyle = '#475569';
            ctx.fillRect(bw.x + 1, bw.y + 1, 3, 3);
            ctx.fillRect(bw.x + bw.w - 4, bw.y + 1, 3, 3);
            ctx.fillRect(bw.x + 1, bw.y + bw.h - 4, 3, 3);
            ctx.fillRect(bw.x + bw.w - 4, bw.y + bw.h - 4, 3, 3);
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(bw.x + 1, bw.y + 1, 1, 1);
            ctx.fillRect(bw.x + bw.w - 4, bw.y + 1, 1, 1);
          }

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
        }
        // 変身中は「SMASH!」ヒント表示
        if (this.player.isTransformed) {
          ctx.font = 'bold 7px monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(0,0,0,0.7)';
          ctx.fillText('SMASH!', bw.x + bw.w / 2 + 1, bw.y - 3);
          ctx.fillStyle = '#ffe066';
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
          ctx.fillStyle = '#3b1c0e';
          ctx.fillRect(x, y, bl.w, bl.h);
          ctx.fillStyle = '#a85a32';
          ctx.fillRect(x + 1, y + 1, bl.w - 2, bl.h - 2);
          // レンガ目地とハイライト・影
          ctx.fillStyle = '#5c2d18';
          ctx.fillRect(x + 1, y + 8, bl.w - 2, 2);
          ctx.fillRect(x + 8, y + 1, 2, 8);
          ctx.fillRect(x + 4, y + 10, 2, bl.h - 11);
          ctx.fillRect(x + 13, y + 10, 2, bl.h - 11);
          ctx.fillStyle = '#e0a070';
          ctx.fillRect(x + 1, y + 1, 6, 1);
          ctx.fillRect(x + 11, y + 1, bl.w - 12, 1);
          ctx.fillRect(x + 1, y + 10, 2, 1);
          ctx.fillRect(x + 7, y + 10, 5, 1);
        } else if (bl.used) {
          ctx.fillStyle = '#1e1612';
          ctx.fillRect(x, y, bl.w, bl.h);
          ctx.fillStyle = '#6b5344';
          ctx.fillRect(x + 1, y + 1, bl.w - 2, bl.h - 2);
          ctx.fillStyle = '#8b715f';
          ctx.fillRect(x + 1, y + 1, bl.w - 2, 1);
          ctx.fillStyle = '#4a382d';
          ctx.fillRect(x + 3, y + 3, 2, 2);
          ctx.fillRect(x + bl.w - 5, y + 3, 2, 2);
          ctx.fillRect(x + 3, y + bl.h - 5, 2, 2);
          ctx.fillRect(x + bl.w - 5, y + bl.h - 5, 2, 2);
        } else {
          const pulse = Math.floor(this.time * 4) % 2 === 0 ? '#ffc93c' : '#ffae24';
          ctx.fillStyle = '#5c2d08';
          ctx.fillRect(x, y, bl.w, bl.h);
          ctx.fillStyle = pulse;
          ctx.fillRect(x + 1, y + 1, bl.w - 2, bl.h - 2);
          ctx.fillStyle = '#fff3b0';
          ctx.fillRect(x + 2, y + 2, bl.w - 4, 2);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(x + 2, y + bl.h - 3, bl.w - 4, 2);
          // 鋲
          ctx.fillStyle = '#78350f';
          ctx.fillRect(x + 2, y + 2, 2, 2);
          ctx.fillRect(x + bl.w - 4, y + 2, 2, 2);
          ctx.fillRect(x + 2, y + bl.h - 4, 2, 2);
          ctx.fillRect(x + bl.w - 4, y + bl.h - 4, 2, 2);
          // ？マーク
          ctx.font = '900 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#66380a';
          ctx.fillText('?', x + bl.w / 2 + 1, y + 13);
          ctx.fillStyle = '#fffbe6';
          ctx.fillText('?', x + bl.w / 2, y + 12);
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
      const wave = Math.sin(this.time * 5.5) * 2;
      // 到達時のソフト発光オーラ
      if (cp.reached) {
        const g = ctx.createRadialGradient(cp.x + 8, cp.y + 11, 2, cp.x + 8, cp.y + 11, 22);
        g.addColorStop(0, 'rgba(94, 230, 120, 0.45)');
        g.addColorStop(1, 'rgba(94, 230, 120, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(cp.x - 14, cp.y - 11, 44, 44);
      }
      // 台座
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cp.x - 5, cp.y + 50, 11, 5);
      ctx.fillStyle = '#475569';
      ctx.fillRect(cp.x - 4, cp.y + 51, 9, 3);
      // 支柱（立体感）
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cp.x - 2, cp.y - 1, 5, 52);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cp.x - 1, cp.y, 3, 51);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cp.x - 1, cp.y, 1, 51);
      // 旗（なびき＋縁取り＋ハイライト）
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(cp.x + 2, cp.y + 2);
      ctx.lineTo(cp.x + 21, cp.y + 9 + wave);
      ctx.lineTo(cp.x + 2, cp.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = cp.reached ? '#22c55e' : '#64748b';
      ctx.beginPath();
      ctx.moveTo(cp.x + 2, cp.y + 4);
      ctx.lineTo(cp.x + 18, cp.y + 9 + wave);
      ctx.lineTo(cp.x + 2, cp.y + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = cp.reached ? '#86efac' : '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(cp.x + 2, cp.y + 4);
      ctx.lineTo(cp.x + 18, cp.y + 9 + wave);
      ctx.lineTo(cp.x + 2, cp.y + 9);
      ctx.closePath();
      ctx.fill();
      // 頂部の球飾り
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(cp.x + 0.5, cp.y - 1, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cp.reached ? '#fde047' : '#e2e8f0';
      ctx.beginPath(); ctx.arc(cp.x + 0.5, cp.y - 1, 2.5, 0, Math.PI * 2); ctx.fill();
    },

    renderMiniBoss() {
      const mb = this.stage.miniBoss;
      if (!mb) return;
      const isDefeating = mb.defeated && mb.defeatTimer > 0;
      if (mb.defeated && !isDefeating) return;

      const cx = Math.round(mb.x + mb.w / 2);
      const bottomY = Math.round(mb.groundY);
      const flash = mb.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0;
      const lunge = mb.attackAnim > 0 ? -Math.sin((mb.attackAnim / 0.35) * Math.PI) * 18 : 0;
      const bob = (!isDefeating && Math.sin(mb.phase) > 0.3) ? -2 : 0;

      // 撃破後の点滅＆消滅演出
      if (isDefeating) {
        const blinkOn = Math.floor(this.time * 16) % 2 === 0;
        if (!blinkOn) return;
      }

      const stageId = this.stage.id;
      if (Assets.hasMiniBoss(stageId)) {
        const key = String(stageId);
        const cfg = CONFIG.ASSETS.miniBosses[key];
        const img = Assets.miniBossImages[key];
        const cols = cfg.cols || Math.max(1, Math.round(img.width / img.height));
        const sw = img.width / cols;
        const sh = img.height;
        const idleCount = Math.max(1, cols - 1);
        let frameIdx;
        if (isDefeating) {
          // 一番右のコマ（撃破後）を表示
          frameIdx = cols - 1;
        } else if (idleCount === 1) {
          frameIdx = 0;
        } else {
          // 1→4→4→1（ピンポン）で滑らかにループ（Stage4は3コマ: 0→1→2→1）
          const seq = [];
          for (let i = 0; i < idleCount; i++) seq.push(i);
          for (let i = idleCount - 2; i >= 1; i--) seq.push(i);
          const step = Math.floor(this.time * 5) % seq.length;
          frameIdx = seq[step];
        }
        const drawH = cfg.drawHeight || 58;
        const drawW = Math.round(drawH * (sw / sh));
        const bottomOffset = Math.round(drawH * (cfg.bottomPad || 0));
        const drawTop = -drawH + bottomOffset;

        // 足元の影
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(cx - Math.round(drawW * 0.34), bottomY - 2, Math.round(drawW * 0.68), 4);

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(cx + lunge, bottomY);
        if (isDefeating) {
          // 終盤にかけて少しフェードアウト
          ctx.globalAlpha = Math.max(0.25, Math.min(1, mb.defeatTimer / 0.6));
        }
        if (flash) ctx.filter = 'brightness(1.85)';
        ctx.drawImage(img, frameIdx * sw, 0, sw, sh, -drawW / 2, drawTop, drawW, drawH);
        ctx.filter = 'none';
        ctx.restore();
        return;
      }

      if (isDefeating) return;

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

      ctx.restore();
    },

    hasAliveStageBoss() {
      const aliveMidBoss = this.stage && this.stage.enemies && this.stage.enemies.some((e) => e.boss && e.alive);
      const aliveMiniBoss = this.stage && this.stage.miniBoss && !this.stage.miniBoss.defeated;
      return Boolean(aliveMidBoss || aliveMiniBoss);
    },

    renderGoal() {
      if (this.hasAliveStageBoss()) return;
      const g = this.stage.goal;
      if (Assets.has('goalPortal')) {
        const img = Assets.images.goalPortal;
        const cfg = CONFIG.ASSETS.goalPortal;
        const cols = cfg.cols || 5;
        const rows = cfg.rows || 2;
        const total = cols * rows;
        const idx = Math.floor(this.time * 8) % total;
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const fw = img.naturalWidth / cols;
        const fh = img.naturalHeight / rows;
        const drawH = 74;
        const drawW = Math.round(drawH * (fw / fh));
        const cx = Math.round(g.x + g.w / 2);
        const bottomY = Math.round(g.y + g.h);
        // 足元の影＆控えめな発光オーラ
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath();
        ctx.ellipse(cx, bottomY - 1, drawW * 0.40, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        const glow = ctx.createRadialGradient(cx, bottomY - drawH * 0.5, 4, cx, bottomY - drawH * 0.5, drawH * 0.52);
        glow.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(cx - drawH * 0.55, bottomY - drawH * 1.05, drawH * 1.1, drawH * 1.1);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, col * fw, row * fh, fw, fh, Math.round(cx - drawW / 2), Math.round(bottomY - drawH + 4), drawW, drawH);
        ctx.restore();
        return;
      }
      const pulse = Math.sin(this.time * 4) * 3;
      const cx = g.x + 14;
      const cy = g.y + 10 + pulse;

      // 影
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(g.x - 7, g.y + g.h - 2, g.w + 14, 4);
      // 階段状台座（アウトライン＋ハイライト）
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(g.x - 6, g.y + g.h - 11, g.w + 12, 12);
      ctx.fillStyle = '#475569';
      ctx.fillRect(g.x - 5, g.y + g.h - 10, g.w + 10, 10);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(g.x - 5, g.y + g.h - 10, g.w + 10, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(g.x - 2, g.y + g.h - 6, g.w + 4, 2);
      // 支柱（メタリックグラデ）
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(g.x + 11, g.y + 4, 6, g.h - 14);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(g.x + 12, g.y + 4, 4, g.h - 14);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(g.x + 12, g.y + 4, 1.5, g.h - 14);

      // 発光オーラ
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 30);
      glow.addColorStop(0, 'rgba(255, 249, 196, 0.95)');
      glow.addColorStop(0.45, 'rgba(108, 229, 255, 0.5)');
      glow.addColorStop(1, 'rgba(108, 229, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 30, cy - 30, 60, 60);

      // 回転する光の粒
      for (let k = 0; k < 3; k++) {
        const ang = this.time * 3 + (k * Math.PI * 2) / 3;
        const sx = cx + Math.cos(ang) * 14;
        const sy = cy + Math.sin(ang) * 9;
        ctx.fillStyle = k === 0 ? '#fff9d6' : '#a5f3fc';
        ctx.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, 2, 2);
      }

      // ゴールクリスタル（外枠＋多面カット＋光沢）
      ctx.fillStyle = '#0c4a6e';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12); ctx.lineTo(cx + 10, cy); ctx.lineTo(cx, cy + 12); ctx.lineTo(cx - 10, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 10); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx, cy + 10); ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#a5f3fc';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 10); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx, cy + 2); ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.moveTo(cx - 2, cy - 7); ctx.lineTo(cx + 1, cy - 2); ctx.lineTo(cx - 4, cy - 1);
      ctx.closePath();
      ctx.fill();
    },

    renderCoins() {
      for (const c of this.stage.coins) {
        if (c.collected) continue;
        // ドロップコインは消滅前の2秒間（8〜10秒）点滅
        if (c.isDrop && (c.dropAge || 0) >= 8.0 && Math.floor(this.time * 14) % 2 === 0) continue;
        const bob = Math.round(Math.sin(this.time * 4.5 + c.phase) * 2.5);
        const x = Math.round(c.x);
        const y = Math.round(c.y + bob);
        const rx = Math.max(1.8, Math.abs(Math.cos(this.time * 4 + c.phase)) * 5.2);
        // やわらかい円形グロー
        const g = ctx.createRadialGradient(x, y, 1, x, y, 9);
        g.addColorStop(0, 'rgba(255, 228, 102, 0.45)');
        g.addColorStop(1, 'rgba(255, 228, 102, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 9, y - 9, 18, 18);
        // 外周アウトライン（濃い茶）
        ctx.fillStyle = '#4a2606';
        ctx.beginPath(); ctx.ellipse(x, y, rx + 1.1, 6.4, 0, 0, Math.PI * 2); ctx.fill();
        // 盛り上がった外リム（明るい金枠）
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.ellipse(x, y, rx, 5.3, 0, 0, Math.PI * 2); ctx.fill();
        // リム下側シャドウ（立体感）
        ctx.fillStyle = '#d97706';
        ctx.beginPath(); ctx.ellipse(x + 0.15, y + 0.35, Math.max(0.8, rx * 0.92), 4.7, 0, 0, Math.PI * 2); ctx.fill();
        // 内側の凹み（上側に濃い影が落ちる）
        if (rx > 2.0) {
          ctx.fillStyle = '#92400e';
          ctx.beginPath(); ctx.ellipse(x, y, rx * 0.72, 3.9, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#eab308';
          ctx.beginPath(); ctx.ellipse(x + 0.25, y + 0.35, rx * 0.62, 3.3, 0, 0, Math.PI * 2); ctx.fill();
          // 中央の縦ライン（レリーフ）
          ctx.fillStyle = '#b45309';
          ctx.fillRect(x - 0.6, y - 2.1, 1.4, 4.4);
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(x - 0.2, y - 1.9, 0.9, 4.0);
        }
      }
    },

    renderItems() {
      for (const it of this.stage.items) {
        if (it.collected) continue;
        const x = Math.round(it.x);
        const y = Math.round(it.y + Math.sin(this.time * 4 + it.phase) * 3);
        const glowColor = it.kind === 'invincible' ? 'rgba(255,241,118,0.52)'
          : it.kind === 'oneup' ? 'rgba(94,230,120,0.45)'
          : it.kind === 'heal' ? 'rgba(255,105,165,0.48)'
          : 'rgba(110,214,255,0.45)';
        const g = ctx.createRadialGradient(x, y, 2, x, y, 13);
        g.addColorStop(0, glowColor);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 13, y - 13, 26, 26);

        if (it.kind === 'weaponA' || it.kind === 'weaponB') {
          const charDef = CONFIG.CHARACTERS[this.player.charId];
          const wObj = charDef.weapons[it.kind === 'weaponA' ? 1 : 2];
          this.drawWeaponIconOnCanvas(ctx, wObj ? wObj.id : 'slingshot', x, y, 1.08);
        } else if (it.kind === 'invincible') {
          if (Assets.has('itemChange')) {
            const sp = this.player.charId === 'boy' ? ITEM_SPRITES.change.boy : ITEM_SPRITES.change.girl;
            const dh = 24;
            const dw = Math.round(dh * (sp.w / sp.h));
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(Assets.images.itemChange, sp.x, sp.y, sp.w, sp.h, x - dw / 2, y - dh / 2, dw, dh);
            ctx.restore();
          } else {
            const outerCol = Math.floor(this.time * 12) % 2 === 0 ? '#fde047' : '#7dd3fc';
            ctx.beginPath();
            for (let k = 0; k < 5; k++) {
              const ang = -Math.PI / 2 + (k * Math.PI * 2) / 5;
              const px = x + Math.cos(ang) * 8.5;
              const py = y + Math.sin(ang) * 8.5;
              if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              const ang2 = ang + Math.PI / 5;
              ctx.lineTo(x + Math.cos(ang2) * 3.8, y + Math.sin(ang2) * 3.8);
            }
            ctx.closePath();
            ctx.fillStyle = '#5c2d08';
            ctx.fill();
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
            ctx.fillStyle = outerCol;
            ctx.fill();
            ctx.fillStyle = '#fffbeb';
            ctx.fillRect(x - 1, y - 3, 2, 2);
          }
        } else if (it.kind === 'heal') {
          // 滑らかな一体型ベジェ曲線ハート（真ん中の切れ目なし）
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x, y + 6.5);
          ctx.bezierCurveTo(x - 1, y + 5.2, x - 7.8, y + 1.2, x - 7.8, y - 2.6);
          ctx.bezierCurveTo(x - 7.8, y - 6.0, x - 4.2, y - 7.2, x - 1.4, y - 5.2);
          ctx.bezierCurveTo(x - 0.5, y - 4.6, x, y - 3.6, x, y - 3.2);
          ctx.bezierCurveTo(x, y - 3.6, x + 0.5, y - 4.6, x + 1.4, y - 5.2);
          ctx.bezierCurveTo(x + 4.2, y - 7.2, x + 7.8, y - 6.0, x + 7.8, y - 2.6);
          ctx.bezierCurveTo(x + 7.8, y + 1.2, x + 1, y + 5.2, x, y + 6.5);
          ctx.closePath();
          ctx.lineJoin = 'round';
          ctx.strokeStyle = '#4c0519';
          ctx.lineWidth = 2.6;
          ctx.stroke();
          ctx.fillStyle = '#fb7185';
          ctx.fill();
          // ハイライト（上部ツヤ）
          ctx.fillStyle = '#fda4af';
          ctx.beginPath();
          ctx.ellipse(x - 3.2, y - 3.0, 2.0, 1.3, -0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff1f2';
          ctx.fillRect(x - 4, y - 4, 1.5, 1.5);
          ctx.restore();
        } else if (it.kind === 'oneup') {
          ctx.fillStyle = '#052e16';
          ctx.fillRect(x - 8, y - 7, 16, 14);
          ctx.fillStyle = '#16a34a';
          ctx.fillRect(x - 7, y - 6, 14, 12);
          ctx.fillStyle = '#4ade80';
          ctx.fillRect(x - 6, y - 5, 12, 8);
          ctx.fillStyle = '#dcfce7';
          ctx.fillRect(x - 6, y - 5, 12, 2);
          ctx.font = 'bold 7px monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#052e16';
          ctx.fillText('1U', x + 1, y + 4);
          ctx.fillStyle = '#ffffff';
          ctx.fillText('1U', x, y + 3);
          ctx.textAlign = 'left';
        }
      }
    },

    renderEnemyProjectiles() {
      for (const ep of this.enemyProjectiles) {
        const x = Math.round(ep.x);
        const y = Math.round(ep.y);
        if (ep.kind === 'fireTrail') {
          const maxLife = ep.maxLife || 2.2;
          const lifeRatio = Math.max(0, Math.min(1, ep.life / maxLife));
          const age = maxLife - ep.life;
          const fadeIn = Math.min(1, age / 0.12);
          const fadeOut = ep.life < 0.55 ? Math.max(0, ep.life / 0.55) : 1;
          const alpha = fadeIn * fadeOut;
          const seed = ep.x * 0.37;
          const hw = ep.w * 0.5;
          const baseScale = 0.55 + 0.45 * Math.min(1, lifeRatio * 1.4);

          ctx.save();
          // 焦げ跡＆地面の照り返しグロー
          ctx.globalAlpha = alpha * 0.55;
          ctx.fillStyle = '#29150e';
          ctx.fillRect(Math.round(x - hw - 1), y - 1, Math.round(ep.w + 2), 3);

          const glowR = ep.w * 0.9;
          const glow = ctx.createRadialGradient(x, y - 3, 1, x, y - 3, glowR);
          glow.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
          glow.addColorStop(0.55, 'rgba(220, 38, 38, 0.25)');
          glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
          ctx.globalAlpha = alpha;
          ctx.fillStyle = glow;
          ctx.fillRect(x - glowR, y - glowR * 0.9, glowR * 2, glowR * 1.1);

          // 3本の揺れる炎の舌（外：赤 → 中：橙 → 芯：黄白）
          const drawTongue = (ox, tw, th, sway, color) => {
            const tx = x + ox;
            const tipX = tx + sway;
            const tipY = y - th;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(tx - tw, y);
            ctx.quadraticCurveTo(tx - tw * 0.9, y - th * 0.45, tipX, tipY);
            ctx.quadraticCurveTo(tx + tw * 0.9, y - th * 0.45, tx + tw, y);
            ctx.closePath();
            ctx.fill();
          };

          const t = this.time;
          const hMid = (ep.h * 1.45 + Math.sin(t * 24 + seed) * 3.0) * baseScale;
          const hL = (ep.h * 1.0 + Math.sin(t * 19 + seed + 1.7) * 2.3) * baseScale;
          const hR = (ep.h * 1.08 + Math.cos(t * 21 + seed + 3.1) * 2.4) * baseScale;
          const swayMid = Math.sin(t * 13 + seed) * 2.4;
          const swayL = Math.cos(t * 15 + seed + 1.2) * 1.8 - 1.2;
          const swayR = Math.sin(t * 14 + seed + 2.4) * 1.8 + 1.2;

          // 外層（赤）
          drawTongue(-4.5, 4.6, hL, swayL, '#dc2626');
          drawTongue(4.5, 4.6, hR, swayR, '#dc2626');
          drawTongue(0, 6.2, hMid, swayMid, '#ef4444');
          // 中層（オレンジ）
          drawTongue(-4.2, 3.0, hL * 0.74, swayL * 0.85, '#f97316');
          drawTongue(4.2, 3.0, hR * 0.74, swayR * 0.85, '#f97316');
          drawTongue(0, 4.3, hMid * 0.78, swayMid * 0.8, '#fb923c');
          // 内芯（黄〜白）
          drawTongue(0, 2.6, hMid * 0.46, swayMid * 0.55, '#fde047');
          drawTongue(0, 1.5, hMid * 0.25, swayMid * 0.3, '#fef9c3');

          // 立ち上る火の粉（2粒）
          for (let s = 0; s < 2; s++) {
            const sp = (t * 2.2 + seed + s * 0.53) % 1;
            const sx = x + Math.sin(t * 9 + seed + s * 2.5) * 5.5 + (s === 0 ? -2.5 : 2.5);
            const sy = y - 4 - sp * (ep.h * 2.2);
            ctx.globalAlpha = alpha * (1 - sp);
            ctx.fillStyle = sp < 0.45 ? '#fef08a' : '#fb923c';
            ctx.fillRect(Math.round(sx), Math.round(sy), sp < 0.5 ? 2 : 1, sp < 0.5 ? 2 : 1);
          }
          ctx.restore();
          continue;
        }
        if (ep.kind === 'groundSpike') {
          if (ep.delay > 0 || ep.curH <= 1) continue;
          const hw = Math.floor(ep.w / 2);
          const h = Math.round(ep.curH);
          ctx.save();
          ctx.fillStyle = '#291d14';
          ctx.beginPath();
          ctx.moveTo(x - hw - 1, y);
          ctx.lineTo(x, y - h - 1);
          ctx.lineTo(x + hw + 1, y);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = ep.isBoss ? '#92400e' : '#78350f';
          ctx.beginPath();
          ctx.moveTo(x - hw + 1, y);
          ctx.lineTo(x, y - h + 2);
          ctx.lineTo(x + hw - 1, y);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = ep.isBoss ? '#fbbf24' : '#d6b08c';
          ctx.beginPath();
          ctx.moveTo(x - Math.floor(hw * 0.55), y);
          ctx.lineTo(x, y - h + 4);
          ctx.lineTo(x + 1, y);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          continue;
        }
        if (ep.kind === 'poisonPuddle') {
          const alpha = ep.life < 0.55 ? Math.max(0, ep.life / 0.55) : 0.92;
          const hw = Math.floor(ep.w / 2);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#4c1d95';
          ctx.fillRect(x - hw, y - 4, ep.w, 6);
          ctx.fillStyle = '#9333ea';
          ctx.fillRect(x - hw + 2, y - 5, ep.w - 4, 5);
          ctx.fillStyle = '#a3e635';
          const b1 = Math.round(Math.sin(this.time * 8 + ep.x) * 1.5);
          const b2 = Math.round(Math.cos(this.time * 6 + ep.x * 0.5) * 1.5);
          ctx.fillRect(x - 8, y - 5 + b1, 4, 2);
          ctx.fillRect(x + 5, y - 5 + b2, 3, 2);
          ctx.restore();
          continue;
        }
        if (ep.kind === 'electricOrb') {
          ctx.save();
          ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
          ctx.beginPath();
          ctx.arc(x, y, ep.r + 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f766e';
          ctx.beginPath();
          ctx.arc(x, y, ep.r + 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#6ee7b7';
          ctx.beginPath();
          ctx.arc(x, y, ep.r - 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ecfeff';
          ctx.fillRect(x - 2, y - 2, 4, 4);
          ctx.restore();
          continue;
        }
        if (ep.kind === 'chemFlask') {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(this.time * 12);
          ctx.fillStyle = '#3b0764';
          ctx.fillRect(-5, -5, 10, 10);
          ctx.fillStyle = '#c084fc';
          ctx.fillRect(-4, -3, 8, 7);
          ctx.fillStyle = '#e9d5ff';
          ctx.fillRect(-2, -6, 4, 3);
          ctx.restore();
          continue;
        }
        if (ep.kind === 'poisonGlob') {
          ctx.fillStyle = '#3b0764';
          ctx.fillRect(x - 4, y - 4, 8, 8);
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(x - 3, y - 3, 6, 6);
          ctx.fillStyle = '#a3e635';
          ctx.fillRect(x - 1, y - 2, 2, 2);
          continue;
        }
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
          // 軌跡ライン（放物線に沿った速度ベクトル）
          ctx.save();
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - pr.vx * 0.032, y - pr.vy * 0.032);
          ctx.stroke();
          // 外枠＋光沢のあるパチンコ玉（鉄球＋黄色ハイライト）
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(x, y, 3.1, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(x - 1.0, y - 1.0, 1.3, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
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
        } else if (pr.kind === 'beam') {
          const alpha = Math.max(0.1, pr.life / (pr.maxLife || 0.34));
          const bx = pr.dir === 1 ? x : x - pr.w;
          const halfH = Math.max(4, (pr.h * 0.5) * (0.72 + 0.28 * Math.sin(this.time * 40)));
          ctx.save();
          ctx.globalAlpha = alpha;
          // 外側グロー（太め）
          ctx.fillStyle = 'rgba(56, 189, 248, 0.40)';
          ctx.fillRect(bx, y - halfH - 7, pr.w, (halfH + 7) * 2);
          // メインビーム
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(bx, y - halfH, pr.w, halfH * 2);
          // コア（白〜水色）
          ctx.fillStyle = '#f0f9ff';
          ctx.fillRect(bx, y - Math.max(2.5, halfH * 0.48), pr.w, Math.max(5, halfH * 0.96));
          // 発射口のスターバースト
          ctx.fillStyle = '#ffe066';
          ctx.beginPath();
          ctx.arc(x, y, halfH + 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(x, y, halfH, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    },

    renderEnemies() {
      for (const e of this.stage.enemies) {
        if (!e.alive && e.deadTimer <= 0) continue;
        if (e.hidden) continue;
        const x = Math.round(e.x);
        const y = Math.round(e.y);
        const cx = x + e.w / 2;
        const bottomY = y + e.h;
        // タヌキ変身中：岩・段ボール・切株・偽コイン・偽ハートとして描画
        if (e.alive && e.kind === 'tanuki' && e.aiState === 'disguise') {
          const dk = e.disguiseKind || 'rock';
          ctx.save();
          if (e.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0) ctx.filter = 'brightness(2)';
          ctx.imageSmoothingEnabled = false;
          if (dk === 'coin') {
            const bob = Math.round(Math.sin(this.time * 4.5 + e.phase) * 2.5);
            const fx = Math.round(cx);
            const fy = Math.round(bottomY - 12 + bob);
            const rx = Math.max(1.8, Math.abs(Math.cos(this.time * 4 + e.phase)) * 5.2);
            const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 9);
            g.addColorStop(0, 'rgba(255, 228, 102, 0.45)');
            g.addColorStop(1, 'rgba(255, 228, 102, 0)');
            ctx.fillStyle = g;
            ctx.fillRect(fx - 9, fy - 9, 18, 18);
            ctx.fillStyle = '#4a2606';
            ctx.beginPath(); ctx.ellipse(fx, fy, rx + 1.1, 6.4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.ellipse(fx, fy, rx, 5.3, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#d97706';
            ctx.beginPath(); ctx.ellipse(fx + 0.15, fy + 0.35, Math.max(0.8, rx * 0.92), 4.7, 0, 0, Math.PI * 2); ctx.fill();
            if (rx > 2.0) {
              ctx.fillStyle = '#92400e';
              ctx.beginPath(); ctx.ellipse(fx, fy, rx * 0.72, 3.9, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#eab308';
              ctx.beginPath(); ctx.ellipse(fx + 0.25, fy + 0.35, rx * 0.62, 3.3, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#b45309';
              ctx.fillRect(fx - 0.6, fy - 2.1, 1.4, 4.4);
              ctx.fillStyle = '#fef9c3';
              ctx.fillRect(fx - 1.1, fy - 2.3, 1.1, 2.5);
            }
            // よく見ると頭の上に小さな葉っぱ（見破るヒント）
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.ellipse(fx + 2, fy - 7, 2.5, 1.3, -0.5, 0, Math.PI * 2); ctx.fill();
          } else if (dk === 'heart') {
            const bob = Math.round(Math.sin(this.time * 4.2 + e.phase) * 2.5);
            const fx = Math.round(cx);
            const fy = Math.round(bottomY - 12 + bob);
            const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 10);
            g.addColorStop(0, 'rgba(251, 113, 133, 0.45)');
            g.addColorStop(1, 'rgba(251, 113, 133, 0)');
            ctx.fillStyle = g;
            ctx.fillRect(fx - 10, fy - 10, 20, 20);
            ctx.fillStyle = '#7f1d1d';
            ctx.beginPath();
            ctx.moveTo(fx, fy + 6.8);
            ctx.bezierCurveTo(fx - 8.8, fy + 1.2, fx - 7.8, fy - 6.8, fx, fy - 2.8);
            ctx.bezierCurveTo(fx + 7.8, fy - 6.8, fx + 8.8, fy + 1.2, fx, fy + 6.8);
            ctx.fill();
            ctx.fillStyle = '#fb7185';
            ctx.beginPath();
            ctx.moveTo(fx, fy + 5.4);
            ctx.bezierCurveTo(fx - 7.2, fy + 0.6, fx - 6.4, fy - 5.4, fx, fy - 1.9);
            ctx.bezierCurveTo(fx + 6.4, fy - 5.4, fx + 7.2, fy + 0.6, fx, fy + 5.4);
            ctx.fill();
            ctx.fillStyle = '#ffe4e6';
            ctx.beginPath(); ctx.ellipse(fx - 2.5, fy - 2.0, 1.4, 0.9, -0.5, 0, Math.PI * 2); ctx.fill();
            // よく見ると頭の上に小さな葉っぱ（見破るヒント）
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.ellipse(fx + 2, fy - 7, 2.5, 1.3, -0.5, 0, Math.PI * 2); ctx.fill();
          } else if (dk === 'box' && Assets.has('itemBlock1')) {
            const col = ITEM_SPRITES.block1.cols[0];
            const row = ITEM_SPRITES.block1.rows[0];
            ctx.drawImage(Assets.images.itemBlock1, col.x, row.y, col.w, row.h, cx - 14, bottomY - 26, 28, 28);
          } else if (Assets.has('itemBlock2')) {
            const rowIdx = dk === 'stump' ? 1 : 0;
            const col = ITEM_SPRITES.block2.cols[0];
            const row = ITEM_SPRITES.block2.rows[rowIdx];
            ctx.drawImage(Assets.images.itemBlock2, col.x, row.y, col.w, row.h, cx - 15, bottomY - 24, 30, 26);
          } else {
            ctx.fillStyle = dk === 'box' ? '#b08968' : '#64748b';
            ctx.fillRect(cx - 10, bottomY - 20, 20, 20);
          }
          ctx.restore();
          continue;
        }
        // ねずみがコインを咥えている／カラスがコインを集めている表示
        if (e.alive && e.kind === 'mouse' && e.hasCoin) {
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(cx + e.facing * 10, bottomY - 8, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(cx + e.facing * 10 - 1, bottomY - 10, 1.5, 2);
        } else if (e.alive && e.kind === 'crow' && (e.crowCoins || 0) > 0) {
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(cx + e.facing * 10, y + 4, 3.5, 0, Math.PI * 2); ctx.fill();
          if (e.crowCoins >= 2) {
            ctx.font = 'bold 7px monospace';
            ctx.fillStyle = '#fef08a';
            ctx.fillText(`x${e.crowCoins}`, cx + 10, y + 2);
          }
        }
        const isAir = e.kind === 'pigeon' || e.kind === 'crow' || e.kind === 'bat';
        if (!isAir && e.alive) {
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(x + 1, y + e.h - 2, e.w - 2, 3);
        }

        if (e.kind === 'turtle' && Assets.hasEnemy('turtle')) {
          const img = Assets.enemyImages.turtle;
          const flash = e.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0;
          let frameIdx;
          if (!e.alive) {
            frameIdx = e.deadTimer > 1.25 ? 6 : 7;
          } else if (e.aiState === 'guard') {
            frameIdx = (e.guardAge || 0) < 0.16 ? 3 : (Math.floor(this.time * 6) % 2 === 0 ? 4 : 5);
          } else {
            frameIdx = Math.floor(this.time * 4.5 + e.phase) % 3;
          }
          const box = TURTLE_SPRITES[frameIdx];
          const sh = img.height;
          const drawH = 42;
          const drawW = Math.round(drawH * (box.w / sh));
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.translate(cx, y + e.h);
          ctx.scale(-e.facing, 1);
          if (flash) ctx.filter = 'brightness(1.85)';
          ctx.drawImage(img, box.x, 0, box.w, sh, -drawW / 2, -drawH + 6, drawW, drawH);
          ctx.filter = 'none';
          ctx.restore();
          continue;
        }

        if ((e.kind === 'lastBoss1' || e.kind === 'lastBoss2') && Assets.hasEnemy(e.kind)) {
          const img = Assets.enemyImages[e.kind];
          const sheet = LAST_BOSS_SPRITES[e.kind];
          const flash = e.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0;
          let box;
          if (!e.alive) {
            box = sheet.damage[e.deadTimer > 1.2 ? 0 : 1];
          } else if (e.hitFlash > 0.04) {
            box = sheet.damage[0];
          } else if (e.aiState === 'attack1') {
            const idx = Math.min(3, Math.floor((e.attackAge || 0) / 0.18));
            box = sheet.attack1[idx];
          } else if (e.aiState === 'attack2') {
            const idx = Math.min(3, Math.floor((e.attackAge || 0) / 0.17));
            box = sheet.attack2[idx];
          } else {
            box = sheet.walk[Math.floor(this.time * 7 + e.phase) % sheet.walk.length];
          }
          const drawH = 54;
          const drawW = Math.round(drawH * (box.w / box.h));
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.translate(cx, y + e.h);
          // 元シートは右向き
          ctx.scale(e.facing, 1);
          if (flash) ctx.filter = 'brightness(1.85)';
          ctx.drawImage(img, box.x, box.y, box.w, box.h, -drawW / 2, -drawH + 2, drawW, drawH);
          ctx.filter = 'none';
          ctx.restore();
          continue;
        }

        if (e.kind === 'monkey' && Assets.hasEnemy('monkey')) {
          const img = Assets.enemyImages.monkey;
          const flash = e.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0;
          let box;
          if (!e.alive) {
            const idx = e.deadTimer > 1.3 ? 0 : (e.deadTimer > 0.9 ? 1 : 2);
            box = MONKEY_SPRITES.defeat[idx];
          } else if (e.aiState === 'hang') {
            box = MONKEY_SPRITES.hang[Math.floor(this.time * 6) % 3];
          } else if (e.aiState === 'jumpToHang') {
            box = MONKEY_SPRITES.hang[0];
          } else if (e.aiState === 'dropFromHang') {
            box = MONKEY_SPRITES.walk[0];
          } else if (e.aiState === 'throw') {
            const idx = (e.throwAge || 0) < 0.16 ? 0 : ((e.throwAge || 0) < 0.32 ? 1 : 2);
            box = MONKEY_SPRITES.throw[idx];
          } else {
            box = MONKEY_SPRITES.walk[Math.floor(this.time * 8 + e.phase) % 4];
          }
          const drawH = e.aiState === 'hang' ? 46 : 38;
          const repScale = e.isRepBoss ? 1.5 : 1;
          const sDrawH = Math.round(drawH * repScale);
          const drawW = Math.round(sDrawH * (box.w / box.h));
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          if (flash) ctx.filter = 'brightness(1.85)';
          if (e.alive && e.aiState === 'hang' && e.anchorX !== undefined) {
            // ぶら下がり時は手の位置を支点にして振り子回転
            ctx.translate(Math.round(e.anchorX), Math.round(e.anchorY));
            ctx.rotate(e.swingAngle || 0);
            ctx.scale(-e.facing, 1);
            ctx.drawImage(img, box.x, box.y, box.w, box.h, -drawW * 0.62, -2, drawW, drawH);
          } else {
            ctx.translate(cx, y + e.h);
            ctx.scale(-e.facing, 1);
            ctx.drawImage(img, box.x, box.y, box.w, box.h, -drawW / 2, -drawH + 2, drawW, drawH);
          }
          ctx.filter = 'none';
          ctx.restore();
          continue;
        }

        if (Assets.hasEnemy(e.kind)) {
          const key = e.kind === 'bossBear' ? 'bear' : e.kind;
          const cfg = CONFIG.ASSETS.enemies[key];
          const img = Assets.enemyImages[key];
          const cols = cfg.cols || 3;
          const sw = img.width / cols;
          const sh = img.height;
          let frameIdx;
          if (e.kind === 'turtle') {
            if (!e.alive) {
              frameIdx = e.deadTimer > 1.25 ? 6 : 7;
            } else if (e.aiState === 'guard') {
              frameIdx = (e.guardAge || 0) < 0.16 ? 3 : (Math.floor(this.time * 6) % 2 === 0 ? 4 : 5);
            } else {
              frameIdx = Math.floor(this.time * 4.5 + e.phase) % 3;
            }
          } else if (cols >= 6 && cfg.frames && cfg.frames.walk) {
            if (!e.alive) {
              frameIdx = cfg.frames.defeat ?? 5;
            } else if (
              e.aiState === 'dash' ||
              e.aiState === 'charge' ||
              e.aiState === 'jump' ||
              e.aiState === 'windup' ||
              e.aiState === 'lunge' ||
              e.aiState === 'stomp'
            ) {
              const dashFrames = cfg.frames.dash || [3, 4];
              const dashFps = cfg.dashFps || 8;
              frameIdx = dashFrames[Math.floor(this.time * dashFps) % dashFrames.length];
            } else {
              const walkFrames = cfg.frames.walk;
              const walkFps = cfg.walkFps || 6;
              frameIdx = walkFrames[Math.floor(this.time * walkFps) % walkFrames.length];
            }
          } else {
            const specialState = !e.alive ||
              e.hitFlash > 0 ||
              e.aiState === 'dash' ||
              e.aiState === 'charge' ||
              e.aiState === 'dive' ||
              e.aiState === 'curl' ||
              e.aiState === 'stomp' ||
              e.aiState === 'lunge' ||
              e.aiState === 'windup';
            frameIdx = (cols >= 3 && specialState)
              ? 2
              : Math.floor(this.time * (isAir ? 7 : 5) + e.phase) % Math.min(2, cols);
          }
          const sizeMult = e.boss ? (e.isRepBoss ? 1.5 : 1.85) : 1;
          const drawH = Math.round((cfg.drawHeight || Math.round(e.h * 1.45)) * sizeMult);
          const drawW = Math.round(drawH * (sw / sh));
          // 画像下端の透過余白分だけ下にずらして接地させる
          const bottomOffset = Math.round(drawH * (cfg.bottomPad || 0));
          const drawTop = -drawH + bottomOffset;
          const flash = e.hitFlash > 0 && Math.floor(this.time * 24) % 2 === 0;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.translate(cx, y + e.h);
          if (e.isRepBoss && e.alive) {
            // 代表強化敵の禍々しい暗いオーラ
            const auraR = Math.round(drawH * 0.42);
            const auraPulse = 0.28 + 0.10 * Math.sin(this.time * 6);
            ctx.fillStyle = `rgba(88, 28, 135, ${auraPulse})`;
            ctx.beginPath();
            ctx.ellipse(0, -drawH * 0.42, auraR, auraR * 0.85, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          // 敵スプライトは左向きが基準のため、facing=1(右)のとき反転する
          ctx.scale(-e.facing, 1);
          if (flash) {
            ctx.filter = 'brightness(1.85)';
          } else if (e.isRepBoss) {
            ctx.filter = 'brightness(0.68) contrast(1.25) saturate(1.15)';
          }
          ctx.drawImage(img, frameIdx * sw, 0, sw, sh, -drawW / 2, drawTop, drawW, drawH);
          ctx.filter = 'none';
          ctx.restore();
          continue;
        }

        ctx.save();
        ctx.translate(cx, y + e.h);
        ctx.scale(e.facing, 1);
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

      const t = Math.max(0, this.time - (this.endingStartTime || 0));
      const groundY = 108;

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
      ectx.arc(240, 82, 26, 0, Math.PI * 2);
      ectx.fill();

      // 地面（右→左の行進感が出るよう草模様をスクロール）
      ectx.fillStyle = '#2d6a3b';
      ectx.fillRect(0, groundY, W, H - groundY);
      ectx.fillStyle = '#6fd16a';
      ectx.fillRect(0, groundY, W, 3);
      ectx.fillStyle = '#3f8a4b';
      const grassScroll = (this.time * 42) % 32;
      for (let gx = -32; gx < W + 32; gx += 32) {
        ectx.fillRect(Math.round(gx + grassScroll), groundY + 6, 10, 2);
        ectx.fillRect(Math.round(gx + grassScroll + 14), groundY + 14, 6, 2);
      }

      // 全キャラ紹介パレード（右から登場 → 中央でアクション＋名前表示 → 左へ退場）
      const cast = [
        { type: 'hero',  id: 'boy',    name: '壱織（いおり）', role: 'しゅじんこう' },
        { type: 'hero',  id: 'girl',   name: '天響（あまね）', role: 'しゅじんこう' },
        { type: 'enemy', id: 'mouse',  name: 'ねずみ',         role: 'てきキャラ' },
        { type: 'enemy', id: 'pigeon', name: 'ハト',           role: 'てきキャラ', fly: true },
        { type: 'enemy', id: 'crow',   name: 'カラス',         role: 'てきキャラ', fly: true },
        { type: 'enemy', id: 'bat',    name: 'コウモリ',       role: 'てきキャラ', fly: true },
        { type: 'enemy', id: 'dog',    name: 'いぬ',           role: 'てきキャラ' },
        { type: 'enemy', id: 'tanuki', name: 'タヌキ',         role: 'てきキャラ' },
        { type: 'enemy', id: 'itachi', name: 'イタチ',         role: 'てきキャラ' },
        { type: 'enemy', id: 'wolf',   name: 'オオカミ',       role: 'てきキャラ' },
        { type: 'enemy', id: 'sika',   name: 'シカ',           role: 'てきキャラ' },
        { type: 'enemy', id: 'boar',   name: 'イノシシ',       role: 'てきキャラ' },
        { type: 'enemy', id: 'snake',  name: 'ヘビ',           role: 'てきキャラ' },
        { type: 'enemy', id: 'bear',   name: 'クマ',           role: 'てきキャラ' },
        { type: 'enemy', id: 'turtle', name: 'カメ',           role: 'てきキャラ' },
        { type: 'enemy', id: 'monkey', name: 'サル',           role: 'てきキャラ' },
        { type: 'boss',  stageId: 1,   name: 'ネズミ親分',     role: 'STAGE 1 ボス' },
        { type: 'boss',  stageId: 2,   name: '非行バト',       role: 'STAGE 2 ボス' },
        { type: 'boss',  stageId: 3,   name: '盗人カラス',     role: 'STAGE 3 ボス' },
        { type: 'boss',  stageId: 4,   name: 'ヤンキーウサギ', role: 'STAGE 4 ボス' },
        { type: 'boss',  stageId: 5,   name: '化かしタヌキ',   role: 'STAGE 5 ボス' },
        { type: 'boss',  stageId: 6,   name: 'スパイシカ',     role: 'STAGE 6 ボス' },
        { type: 'boss',  stageId: 7,   name: '暴君いたち',     role: 'STAGE 7 ボス' },
        { type: 'boss',  stageId: 8,   name: '暴れイノシシ',   role: 'STAGE 8 ボス' },
        { type: 'boss',  stageId: 9,   name: 'ヘビキング',     role: 'STAGE 9 ボス' },
        { type: 'boss',  stageId: 10,  name: 'クマキング',     role: 'STAGE 10 ボス' },
      ];

      const SLOT_DUR = 3.2;
      const ENTER_END = 0.95;
      const ACTION_END = 2.25;
      const slotIdx = Math.floor(t / SLOT_DUR) % cast.length;
      const localT = t % SLOT_DUR;
      const item = cast[slotIdx];

      const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
      const easeInCubic = (u) => u * u * u;

      let cx = W / 2;
      let isAction = false;
      let actionT = 0;
      let actionDur = ACTION_END - ENTER_END;
      let nameAlpha = 0;

      if (localT < ENTER_END) {
        const u = localT / ENTER_END;
        cx = (W + 56) + (W / 2 - (W + 56)) * easeOutCubic(u);
      } else if (localT < ACTION_END) {
        cx = W / 2;
        isAction = true;
        actionT = localT - ENTER_END;
        const fadeIn = Math.min(1, actionT / 0.18);
        const fadeOut = Math.min(1, (ACTION_END - localT) / 0.18);
        nameAlpha = Math.min(fadeIn, fadeOut);
      } else {
        const u = (localT - ACTION_END) / (SLOT_DUR - ACTION_END);
        cx = W / 2 + (-64 - W / 2) * easeInCubic(u);
      }

      // 地面の影
      ectx.save();
      ectx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ectx.beginPath();
      ectx.ellipse(Math.round(cx), groundY + 3, item.type === 'boss' ? 24 : 16, 4, 0, 0, Math.PI * 2);
      ectx.fill();
      ectx.restore();

      const actionProg = isAction ? actionT / actionDur : 0;
      const hopY = isAction
        ? Math.abs(Math.sin(actionProg * Math.PI * (item.type === 'boss' ? 1 : 2))) * (item.type === 'boss' ? 14 : (item.fly ? 10 : 12))
        : 0;
      const flyBase = item.fly ? 26 + Math.sin(this.time * 5.2) * 5 : 0;
      const drawY = Math.round(groundY + 4 - hopY - flyBase);

      // キャラ描画
      if (item.type === 'hero') {
        drawCharacterSprite(ectx, item.id, {
          x: Math.round(cx),
          y: drawY,
          facing: -1,
          grounded: hopY < 1,
          vx: isAction ? 0 : -80,
          animTime: this.time * 1.15,
          attacking: isAction,
          attackProgress: isAction ? Math.min(1, (actionT * 1.4) % 1) : 0,
          scale: 1.5,
          time: this.time,
        });
      } else if (item.type === 'enemy' && item.id === 'turtle' && Assets.hasEnemy('turtle')) {
        const img = Assets.enemyImages.turtle;
        const box = isAction
          ? TURTLE_SPRITES[3 + (Math.floor(this.time * 6) % 3)]
          : TURTLE_SPRITES[Math.floor(this.time * 4.5) % 3];
        const sh = img.height;
        const drawH = 44;
        const drawW = Math.round(drawH * (box.w / sh));
        ectx.save();
        ectx.imageSmoothingEnabled = false;
        ectx.drawImage(img, box.x, 0, box.w, sh, Math.round(cx - drawW / 2), drawY - drawH + 4, drawW, drawH);
        ectx.restore();
      } else if (item.type === 'enemy' && item.id === 'monkey' && Assets.hasEnemy('monkey')) {
        const img = Assets.enemyImages.monkey;
        const box = isAction
          ? MONKEY_SPRITES.throw[Math.min(2, Math.floor(actionProg * 3))]
          : MONKEY_SPRITES.walk[Math.floor(this.time * 8) % 4];
        const drawH = 46;
        const drawW = Math.round(drawH * (box.w / box.h));
        ectx.save();
        ectx.imageSmoothingEnabled = false;
        ectx.drawImage(img, box.x, box.y, box.w, box.h, Math.round(cx - drawW / 2), drawY - drawH, drawW, drawH);
        ectx.restore();
      } else if (item.type === 'enemy' && Assets.hasEnemy(item.id)) {
        const cfg = CONFIG.ASSETS.enemies[item.id];
        const img = Assets.enemyImages[item.id];
        const cols = cfg.cols || 3;
        const sw = img.width / cols;
        const sh = img.height;
        let frameIdx = 0;
        if (cols >= 6 && cfg.frames && cfg.frames.walk) {
          const seq = (isAction && cfg.frames.dash && cfg.frames.dash.length > 0) ? cfg.frames.dash : cfg.frames.walk;
          const fps = isAction ? 8 : (cfg.walkFps || 6);
          frameIdx = seq[Math.floor(this.time * fps) % seq.length];
        } else if (isAction) {
          frameIdx = Math.min(cols - 1, cols >= 3 ? 2 : 1);
        } else {
          frameIdx = Math.floor(this.time * 6) % Math.min(2, cols);
        }
        const rawH = cfg.drawHeight || 42;
        const drawH = Math.min(72, Math.max(38, Math.round(rawH * 0.92)));
        const drawW = Math.round(drawH * (sw / sh));
        const padBottom = Math.round(drawH * (cfg.bottomPad || 0.14));
        ectx.save();
        ectx.imageSmoothingEnabled = false;
        ectx.drawImage(img, frameIdx * sw, 0, sw, sh, Math.round(cx - drawW / 2), drawY - drawH + padBottom, drawW, drawH);
        ectx.restore();
      } else if (item.type === 'boss' && Assets.hasMiniBoss(item.stageId)) {
        const cfg = CONFIG.ASSETS.miniBosses[item.stageId];
        const img = Assets.miniBossImages[String(item.stageId)];
        const cols = cfg.cols || 5;
        const sw = img.width / cols;
        const sh = img.height;
        const frameIdx = isAction ? Math.min(cols - 1, 1 + (Math.floor(this.time * 7) % Math.max(1, cols - 2))) : (Math.floor(this.time * 5) % Math.min(2, cols));
        const drawH = 74;
        const drawW = Math.round(drawH * (sw / sh));
        const padBottom = Math.round(drawH * (cfg.bottomPad || 0.04));
        ectx.save();
        ectx.imageSmoothingEnabled = false;
        ectx.drawImage(img, frameIdx * sw, 0, sw, sh, Math.round(cx - drawW / 2), drawY - drawH + padBottom, drawW, drawH);
        ectx.restore();
      }

      // アクション中のキラキラ演出
      if (isAction) {
        ectx.save();
        ectx.font = 'bold 12px sans-serif';
        ectx.textAlign = 'center';
        const sparkColor = item.type === 'boss' ? '#ffe066' : (item.type === 'hero' ? '#ff9ec9' : '#7ae7ff');
        for (let k = 0; k < 4; k++) {
          const ang = this.time * 5 + k * (Math.PI / 2);
          const rx = cx + Math.cos(ang) * 34;
          const ry = drawY - 26 + Math.sin(ang) * 14;
          ectx.globalAlpha = Math.max(0.3, Math.sin(actionProg * Math.PI));
          ectx.fillStyle = sparkColor;
          ectx.fillText(k % 2 === 0 ? '★' : '✦', rx, ry);
        }
        ectx.restore();
      }

      // 中央アクション時のキャラ名プレート表示
      if (nameAlpha > 0.01) {
        ectx.save();
        ectx.globalAlpha = nameAlpha;
        const panelW = Math.max(150, item.name.length * 16 + 40);
        const panelH = 34;
        const px = Math.round(W / 2 - panelW / 2);
        const py = 10;
        ectx.fillStyle = 'rgba(10, 16, 38, 0.86)';
        ectx.strokeStyle = item.type === 'boss' ? '#fbbf24' : (item.type === 'hero' ? '#ff8ec6' : '#7ae7ff');
        ectx.lineWidth = 2;
        ectx.fillRect(px, py, panelW, panelH);
        ectx.strokeRect(px, py, panelW, panelH);

        ectx.textAlign = 'center';
        ectx.font = 'bold 9px sans-serif';
        ectx.fillStyle = item.type === 'boss' ? '#fde047' : (item.type === 'hero' ? '#ffc2e0' : '#bae6fd');
        ectx.fillText(item.role, W / 2, py + 11);

        ectx.font = 'bold 14px sans-serif';
        ectx.fillStyle = '#ffffff';
        ectx.fillText(item.name, W / 2, py + 27);
        ectx.restore();
      }

      ectx.textAlign = 'left';
    },

    renderPlayer() {
      const p = this.player;
      // 壱織の変身ダッシュ残像を描画
      if (this.dashAfterimages && this.dashAfterimages.length > 0) {
        for (const ai of this.dashAfterimages) {
          const ratio = Math.max(0, ai.life / ai.maxLife);
          ctx.save();
          ctx.globalAlpha = ratio * 0.55;
          // 残像の電撃オーラ
          ctx.fillStyle = 'rgba(122, 231, 255, 0.35)';
          ctx.fillRect(Math.round(ai.x - 11), Math.round(ai.y - 34), 22, 32);
          drawCharacterSprite(ctx, p.charId, {
            x: Math.round(ai.x), y: Math.round(ai.y), facing: ai.facing,
            grounded: ai.grounded, vx: 220, vy: 0, animTime: p.animTime,
            attacking: true, attackProgress: 0.55,
            hurting: false, transformed: true,
            scale: 1, time: this.time,
          });
          ctx.restore();
        }
      }
      const isDamageRedBlink = p.invincibleTimer > 0 && p.starTimer <= 0 && Math.floor(this.time * 16) % 2 === 0;
      // 無敵残り2秒で点滅警告
      if (p.starTimer > 0 && p.starTimer <= 2.0 && Math.floor(this.time * 14) % 2 === 0) return;
      const cx = Math.round(p.x + p.w / 2) + (this.quiz.playerAttackAnim > 0 ? Math.round(Math.sin((this.quiz.playerAttackAnim / 0.6) * Math.PI) * 18) : 0);
      const bottomY = Math.round(p.y + p.h);
      if (p.grounded) { ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.fillRect(Math.round(p.x) - 1, bottomY - 2, p.w + 2, 3); }

      // 変身中（フィールド上でその場12コマ変身アニメを描画）
      if (this.mode === 'transform') {
        const animKey = p.charId === 'boy' ? 'boyTransformAnim' : 'girlTransformAnim';
        if (Assets.has(animKey)) {
          const img = Assets.images[animKey];
          const cfg = CONFIG.ASSETS[animKey];
          const cols = cfg.cols || 6;
          const rows = cfg.rows || 2;
          const totalFrames = cols * rows;
          const frameIdx = Math.min(totalFrames - 1, Math.floor(this.transformAnimTimer / (this.transformAnimFrameMs || 0.115)));
          const col = frameIdx % cols;
          const row = Math.floor(frameIdx / cols);
          const fw = img.naturalWidth / cols;
          const fh = img.naturalHeight / rows;
          const drawH = p.charId === 'boy' ? 92 : 96;
          const drawW = drawH * (fw / fh);
          // シート下部の余白（約100/756）を補正して足元を地面に合わせる
          const footOffset = drawH * (100 / 756);

          ctx.save();
          // 足元と背後に発光オーラ
          const pulse = 0.25 + 0.15 * Math.sin(this.transformAnimTimer * 18);
          ctx.fillStyle = p.charId === 'boy'
            ? `rgba(255, 224, 51, ${pulse})`
            : `rgba(56, 189, 248, ${pulse})`;
          ctx.beginPath();
          ctx.arc(cx, bottomY - 22, 26 + 4 * Math.sin(this.transformAnimTimer * 14), 0, Math.PI * 2);
          ctx.fill();

          ctx.translate(cx, bottomY + footOffset);
          if (p.facing < 0) ctx.scale(-1, 1);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, col * fw, row * fh, fw, fh, -drawW / 2, -drawH, drawW, drawH);
          ctx.restore();
          return;
        }
      }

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
            // 天響（魔法少女）：ブルー＆光のオーラ＋星とハートが回転
            ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
            ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
            ctx.font = 'bold 8px sans-serif';
            ctx.textAlign = 'center';
            for (let k = 0; k < 4; k++) {
              const ang = this.time * 5 + (k * Math.PI) / 2;
              const rx = Math.cos(ang) * 20;
              const ry = Math.sin(ang) * 14;
              ctx.fillStyle = k % 2 === 0 ? '#e0f2fe' : '#38bdf8';
              ctx.fillText(k % 2 === 0 ? '★' : '♥', rx, ry + 3);
            }
            ctx.textAlign = 'left';
          }
          ctx.restore();
        }

        if (hasTransformSheet) {
          const wDef = this.getCurrentWeapon();
          const heloAtkKey = p.charId === 'boy' ? 'boyHeloAttack' : 'girlHeloAttack';
          if (p.attackTimer > 0 && Assets.has(heloAtkKey)) {
            const img = Assets.images[heloAtkKey];
            const cfg = CONFIG.ASSETS[heloAtkKey];
            const cols = cfg.cols || 6;
            const atkDur = Math.max(0.36, wDef ? wDef.duration : 0.36);
            const prog = Math.max(0, Math.min(0.999, 1 - p.attackTimer / atkDur));
            const frame = Math.min(cols - 1, Math.floor(prog * cols));
            const fw = img.naturalWidth / cols;
            const fh = img.naturalHeight;
            const drawH = cfg.drawHeight || (p.charId === 'boy' ? 48 : 54);
            const drawW = drawH * (fw / fh);
            ctx.save();
            ctx.translate(cx, bottomY);
            if (p.facing < 0) ctx.scale(-1, 1);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(img, frame * fw, 0, fw, fh, -drawW / 2, -drawH, drawW, drawH);
            ctx.restore();
            return;
          }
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
        ctx.fillStyle = p.charId === 'boy' ? '#ffe033' : '#38bdf8';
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
      const pachinkoKey = p.charId === 'boy' ? 'boyPachinko' : 'girlPachinko';
      const harisenKey = p.charId === 'boy' ? 'boyHarisen' : 'girlHarisen';
      const specialAtkKey = p.attackTimer > 0 && wDef
        ? (wDef.id === 'slingshot' && Assets.has(pachinkoKey) ? pachinkoKey
          : wDef.id === 'harisen' && Assets.has(harisenKey) ? harisenKey
          : null)
        : null;
      if (specialAtkKey) {
        const img = Assets.images[specialAtkKey];
        const cfg = CONFIG.ASSETS[specialAtkKey];
        const cols = cfg.cols || 6;
        const prog = Math.max(0, Math.min(0.999, 1 - p.attackTimer / wDef.duration));
        const frame = Math.min(cols - 1, Math.floor(prog * cols));
        const fw = img.naturalWidth / cols;
        const fh = img.naturalHeight;
        const drawH = cfg.drawHeight || (p.charId === 'boy' ? 46 : 50);
        const drawW = drawH * (fw / fh);
        ctx.save();
        ctx.translate(cx, bottomY);
        if (p.facing < 0) ctx.scale(-1, 1);
        ctx.imageSmoothingEnabled = false;
        if (isDamageRedBlink) ctx.filter = 'sepia(1) hue-rotate(-50deg) saturate(4)';
        ctx.drawImage(img, frame * fw, 0, fw, fh, -drawW / 2, -drawH, drawW, drawH);
        ctx.restore();
        return;
      }

      drawCharacterSprite(ctx, p.charId, {
        x: cx, y: bottomY, facing: p.facing, grounded: p.grounded,
        vx: p.vx, vy: p.vy, animTime: p.animTime,
        attacking: p.attackTimer > 0,
        attackProgress: p.attackTimer > 0 ? (1 - p.attackTimer / wDef.duration) : 0,
        hurting: isHurting,
        flashColor: isDamageRedBlink ? 'rgba(255, 42, 64, 0.72)' : null,
        starTint: null, scale: 1, time: this.time,
      });

      if (p.attackTimer > 0 && p.activeMeleeWeapon) {
        const wDef = this.getCurrentWeapon();
        const prog = Math.max(0, Math.min(0.999, 1 - p.attackTimer / wDef.duration));
        // スプライトの6コマ攻撃アニメーション（0-1:構え, 2-3:振り下ろし/打撃, 4-5:フォロースルー）に同期
        const frame = Math.min(5, Math.floor(prog * 6));
        const isBoy = p.charId === 'boy';
        const handYBase = isBoy ? -18 : -20;
        const framePose = [
          { hx: 1,  hy: handYBase - 5, ang: -1.35 }, // 0: 振りかぶり開始
          { hx: -1, hy: handYBase - 7, ang: -1.60 }, // 1: 最大溜め
          { hx: 7,  hy: handYBase - 2, ang: -0.35 }, // 2: 振り下ろし
          { hx: 10, hy: handYBase + 2, ang:  0.42 }, // 3: 打撃インパクト
          { hx: 9,  hy: handYBase + 4, ang:  0.78 }, // 4: フォロースルー
          { hx: 6,  hy: handYBase + 2, ang:  0.52 }, // 5: 戻り
        ][frame];
        const showTrail = frame >= 2 && frame <= 4;
        const trailAlpha = frame === 2 ? 0.65 : (frame === 3 ? 0.85 : 0.35);

        ctx.save();
        ctx.translate(cx + p.facing * framePose.hx, bottomY + framePose.hy);
        ctx.scale(p.facing, 1);
        if (p.activeMeleeWeapon === 'stick') {
          if (showTrail) {
            ctx.strokeStyle = `rgba(196, 144, 89, ${(trailAlpha * 0.65).toFixed(2)})`;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, 19, -1.3, framePose.ang); ctx.stroke();
          }
          ctx.rotate(framePose.ang);
          ctx.fillStyle = '#3d2410'; ctx.fillRect(0, -3, 21, 5);
          ctx.fillStyle = '#8f5f32'; ctx.fillRect(1, -2, 19, 3);
          ctx.fillStyle = '#c49059'; ctx.fillRect(2, -2, 16, 1);
          // 小枝
          ctx.fillStyle = '#3d2410'; ctx.fillRect(11, -6, 6, 4);
          ctx.fillStyle = '#8f5f32'; ctx.fillRect(12, -5, 4, 2);
          // 葉っぱ
          ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.ellipse(18, -5, 4, 2.2, -0.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.ellipse(18, -5.5, 2.6, 1.4, -0.4, 0, Math.PI * 2); ctx.fill();
        } else if (p.activeMeleeWeapon === 'colorbat') {
          if (showTrail) {
            ctx.strokeStyle = `rgba(255, 82, 82, ${(trailAlpha * 0.72).toFixed(2)})`;
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(0, 0, 24, -1.35, framePose.ang); ctx.stroke();
          }
          ctx.rotate(framePose.ang);
          // グリップ
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, -2, 8, 4);
          ctx.fillStyle = '#334155'; ctx.fillRect(1, -1, 6, 2);
          // バット本体（テーパー）
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.moveTo(7, -2.5); ctx.lineTo(27, -5.5); ctx.lineTo(29, -4); ctx.lineTo(29, 4); ctx.lineTo(27, 5.5); ctx.lineTo(7, 2.5);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.moveTo(8, -1.8); ctx.lineTo(27, -4.4); ctx.lineTo(27.5, 4.4); ctx.lineTo(8, 1.8);
          ctx.closePath(); ctx.fill();
          // 黄色の帯＆ツヤ
          ctx.fillStyle = '#fde047';
          ctx.fillRect(18, -3, 3, 6);
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.fillRect(9, -2.2, 17, 1.5);
        } else if (p.activeMeleeWeapon === 'harisen') {
          // ハリセン専用モーション画像（iori_harisen.png / amane_harisen.png）に含まれるため別描画は行わない
        } else {
          // リボン（フレームに合わせた弧と振り）
          const arcStart = -Math.PI * 0.78;
          const arcEnd = frame <= 1 ? -Math.PI * 0.45 : (frame === 2 ? Math.PI * 0.05 : Math.PI * 0.36);
          ctx.strokeStyle = `rgba(255, 110, 190, ${(0.35 * trailAlpha + 0.15).toFixed(2)})`;
          ctx.lineWidth = frame === 3 ? 7 : 5;
          ctx.beginPath(); ctx.arc(2, 0, 22, arcStart, arcEnd); ctx.stroke();
          ctx.strokeStyle = `rgba(255, 142, 198, ${(0.75 * (1 - prog * 0.35)).toFixed(2)})`;
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(2, 0, 22, arcStart, arcEnd); ctx.stroke();
          ctx.strokeStyle = '#fff5fa'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(2, 0, 19, arcStart + 0.08, arcEnd - 0.05); ctx.stroke();
        }
        ctx.restore();
      } else if (p.attackTimer > 0 && wDef.id === 'slingshot') {
        // パチンコ構え表示（攻撃モーションの手の位置に合わせる）
        const isBoy = p.charId === 'boy';
        ctx.save();
        ctx.translate(cx + p.facing * 9, bottomY + (isBoy ? -19 : -22));
        ctx.scale(p.facing, 1);
        ctx.fillStyle = '#3d2410';
        ctx.fillRect(-1, -1, 3, 7);
        ctx.fillRect(-2, -6, 3, 6);
        ctx.fillRect(2, -6, 3, 6);
        ctx.fillStyle = '#9c6234';
        ctx.fillRect(0, 0, 1.5, 5);
        ctx.fillRect(-1, -5, 1.5, 5);
        ctx.fillRect(2.5, -5, 1.5, 5);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-3, -2); ctx.lineTo(3, -4); ctx.stroke();
        ctx.restore();
      }
    },

    renderParticles() {
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      if (this.debris && this.debris.length > 0) {
        for (const d of this.debris) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, d.life / 0.45));
          ctx.translate(Math.round(d.x), Math.round(d.y));
          ctx.rotate(d.rot);
          ctx.fillStyle = d.border;
          ctx.fillRect(-d.w / 2 - 1, -d.h / 2 - 1, d.w + 2, d.h + 2);
          ctx.fillStyle = d.color;
          ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
          ctx.fillStyle = d.hi;
          ctx.fillRect(-d.w / 2, -d.h / 2, d.w, 1.5);
          ctx.restore();
        }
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

      // 高精細HTML HUD（値が変わったときだけ更新）
      if (ui.playHud) {
        const hpKey = `${p.hp}/${p.maxHp}`;
        if (this._lastHudHp !== hpKey) {
          this._lastHudHp = hpKey;
          let html = '';
          for (let i = 0; i < p.maxHp; i++) {
            html += `<span class="play-hud-heart${i < p.hp ? '' : ' empty'}">♥</span>`;
          }
          ui.hudHp.innerHTML = html;
        }
        const livesText = `残機:${this.lives}`;
        if (this._lastHudLives !== livesText) {
          this._lastHudLives = livesText;
          ui.hudLives.textContent = livesText;
        }
        const coinsText = `x${this.walletCoins || 0}`;
        if (this._lastHudCoins !== coinsText) {
          this._lastHudCoins = coinsText;
          ui.hudCoins.textContent = coinsText;
        }
        const scoreText = `${this.score}`;
        if (this._lastHudScore !== scoreText) {
          this._lastHudScore = scoreText;
          ui.hudScore.textContent = scoreText;
        }
        const stageText = `ステージ${this.stage.id}`;
        if (this._lastHudStage !== stageText) {
          this._lastHudStage = stageText;
          ui.hudStage.textContent = stageText;
        }
        const curWLv = (this.getWeaponUpgrades(wDef.id).lv || 0);
        const wCacheKey = `${wDef.id}_${curWLv}`;
        if (this._lastHudWeaponId !== wCacheKey) {
          this._lastHudWeaponId = wCacheKey;
          ui.hudWeaponBar.style.background = wDef.color;
          ui.hudWeaponIcon.innerHTML = this.getShopWeaponSvg(wDef.id) || wDef.icon;
          const wLv = (this.getWeaponUpgrades(wDef.id).lv || 0);
          ui.hudWeaponName.textContent = wLv > 0 ? `${wDef.name} Lv${wLv >= 3 ? 'MAX' : wLv}` : wDef.name;
        }
      }

      if (p.starTimer > 0) {
        const ratio = p.starTimer / this.getTransformDuration();
        ctx.fillStyle = 'rgba(12, 18, 34, 0.78)';
        ctx.fillRect(94, 22, 66, 10);
        ctx.fillStyle = Math.floor(this.time * 12) % 2 === 0 ? '#fff176' : '#80f5ff';
        ctx.fillRect(96, 24, Math.max(1, Math.round(62 * ratio)), 6);
      }

      // ロック戦闘中のウェーブ表示（高精細HTML HUD）
      if (ui.hudWave) {
        if (this.activeArena) {
          const ar = this.activeArena;
          const leftCount = ar.waveEnemies.filter((e) => e.alive).length;
          const waveText = `WAVE ${ar.waveIndex + 1}/${ar.waves.length}　残り ${leftCount}`;
          if (this._lastHudWave !== waveText) {
            this._lastHudWave = waveText;
            ui.hudWave.textContent = waveText;
          }
          ui.hudWave.classList.remove('hidden');
        } else {
          ui.hudWave.classList.add('hidden');
        }
      }
      if (!this.activeArena && this.goArrowTimer > 0 && Math.floor(this.time * 7) % 2 === 0) {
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
      if (boss && !this.activeArena && Math.abs(p.x - boss.x) < 260 && Math.abs(p.y - boss.y) < 160) {
        const bx = 136;
        const by = 26;
        const bw = 208;
        const bh = 18;
        ctx.fillStyle = 'rgba(10,12,24,0.92)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        const fillW = Math.max(1, Math.round(((bw - 6) * boss.hp) / boss.maxHp));
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(bx + 3, by + 3, fillW, bh - 6);
        ctx.fillStyle = '#ff6b81';
        ctx.fillRect(bx + 3, by + 3, fillW, 3);
        ctx.font = 'bold 10px "Hiragino Kaku Gothic ProN", "Yu Gothic UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#090b14';
        ctx.lineWidth = 3;
        const label = `BOSS  ${boss.hp} / ${boss.maxHp}`;
        ctx.strokeText(label, 240, by + bh / 2 + 0.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, 240, by + bh / 2 + 0.5);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }

      // コンボ表示（コンボ数が増えるほどサイズ・色・動きが派手に！）
      if (this.comboCount >= 2 && this.comboTimer > 0) {
        const c = this.comboCount;
        const ratio = Math.max(0, Math.min(1, this.comboTimer / 3.0));
        const tier = c >= 10 ? 4 : (c >= 7 ? 3 : (c >= 4 ? 2 : 1));
        const hue = Math.floor((this.time * 240) % 360);
        const mainColor = tier === 4
          ? `hsl(${hue}, 100%, 70%)`
          : (tier === 3 ? '#fb7185' : (tier === 2 ? '#fb923c' : '#fef08a'));
        const borderColor = tier === 4
          ? `hsl(${(hue + 60) % 360}, 100%, 65%)`
          : (tier === 3 ? '#ffe4e6' : (tier === 2 ? '#fed7aa' : '#fde047'));
        const subText = tier === 4
          ? 'FEVER! コイン超UP!'
          : (tier === 3 ? 'コイン大UP!' : (tier === 2 ? 'コイン中UP!' : 'コインUP!'));
        const baseScale = 1 + (tier - 1) * 0.12;
        const popScale = 1 + (this.comboPopAnim || 0) * (0.28 + tier * 0.06);
        const pulseScale = tier >= 2 ? 1 + Math.sin(this.time * (6 + tier * 2)) * (0.03 * tier) : 1;
        const shakeX = tier >= 3 ? (Math.sin(this.time * 48) * (tier === 4 ? 2.2 : 1.1)) : 0;
        const shakeY = tier >= 4 ? (Math.cos(this.time * 42) * 1.4) : 0;

        ctx.save();
        ctx.translate(410 + shakeX, 60 + shakeY);
        ctx.scale(baseScale * popScale * pulseScale, baseScale * popScale * pulseScale);

        ctx.fillStyle = tier === 4 ? 'rgba(20, 8, 38, 0.88)' : 'rgba(10, 14, 28, 0.82)';
        ctx.fillRect(-48, -18, 96, 34);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = tier >= 3 ? 2 : 1.2;
        ctx.strokeRect(-48, -18, 96, 34);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.font = '900 13px "Hiragino Kaku Gothic ProN", "Yu Gothic UI", system-ui, sans-serif';
        ctx.strokeStyle = '#090b14';
        ctx.lineWidth = 3;
        const comboStr = `${c} COMBO`;
        ctx.strokeText(comboStr, 0, -6);
        ctx.fillStyle = mainColor;
        ctx.fillText(comboStr, 0, -6);

        ctx.font = '800 7.5px "Hiragino Kaku Gothic ProN", "Yu Gothic UI", system-ui, sans-serif';
        ctx.strokeText(subText, 0, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(subText, 0, 6);

        // 残り時間ゲージ（3秒）
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fillRect(-44, 11, 88, 3);
        ctx.fillStyle = mainColor;
        ctx.fillRect(-44, 11, Math.round(88 * ratio), 3);

        ctx.restore();
      }
    },

    renderDebug() {
      const p = this.player;
      const wDef = this.getCurrentWeapon();
      const aliveEnemies = this.stage.enemies.filter((e) => e.alive).length;
      const target = ui.debugText || ui.debugOverlay;
      target.textContent =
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
