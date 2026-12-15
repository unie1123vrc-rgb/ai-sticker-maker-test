/* ============================================================
 *  画面の言語（日本語 / English）
 *  - 文言は日本語をキーにして、英語の訳を引く
 *  - パーツ名は item.en があればそれを、なければ下の辞書を使う
 * ============================================================ */
(function () {
  const L = (window.LOGO = window.LOGO || {});
  const UI_KEY = 'logoGen.uiLang';

  L.lang = (() => {
    try { const v = localStorage.getItem(UI_KEY); if (v === 'ja' || v === 'en') return v; } catch {}
    return /^ja\b/i.test(navigator.language || '') ? 'ja' : 'en';
  })();
  L.setLang = (v) => { L.lang = v; try { localStorage.setItem(UI_KEY, v); } catch {} };

  /* ---------- 画面の文言 ---------- */
  const EN = {
    'ロゴジェネレーター': 'AI Usage Sticker Maker',
    'パーツを選んでAI使用表記のロゴをつくる': 'Mix parts to make an AI-usage badge',
    'ランダム': 'Random', 'リセット': 'Reset', '設定を保存': 'Save settings', '設定を読込': 'Load settings',
    '240px以下の文字': 'Text at 240px or smaller', 'そのまま': 'As is', '1行目だけ大きく': 'Line 1 only, larger', '文字なし': 'No text',
    'サイズ': 'Size', 'PNGで保存': 'Save PNG', 'SVGで保存': 'Save SVG', 'PNGをコピー': 'Copy PNG',
    'まとめて': 'Bundle', '設定JSON': 'Settings JSON', 'ZIPで保存': 'Save ZIP',
    'AI使用表記・文字': 'AI label & text', '表記の種類': 'Label type', '言語': 'Language',
    '強調する部分': 'Highlighted part', '1行目': 'Line 1', '2行目': 'Line 2', 'フォント': 'Font',
    '丸ゴシック系': 'Rounded sans', 'ゴシック系': 'Sans', '明朝系': 'Serif',
    'PCのフォント名を指定': 'Installed font (by name)', 'フォントファイルを読込': 'Load a font file',
    '太さ': 'Weight', '極太': 'Black', '太字': 'Bold', 'ふつう': 'Regular',
    'フォント名（例: M PLUS Rounded 1c）': 'Font name (e.g. M PLUS Rounded 1c)',
    'フォントファイル（.ttf / .otf / .woff）': 'Font file (.ttf / .otf / .woff)',
    '文字の上下位置': 'Text vertical position',
    'AIを使ったところ（下のマークを「AI用途アイコン」にすると表示）': 'Where AI was used (shown when the bottom mark is “AI usage icons”)',
    '文字の下地': 'Text backdrop', 'ロゴの色': 'Logo colors', 'キャラ': 'Character',
    'パーツで作る': 'Build from parts', '完成画像を使う': 'Use an image', 'キャラなし': 'No character',
    'キャラタイプ（パーツのお手本。あとから自由に組み替えOK）': 'Character type (a starting set — mix freely afterwards)',
    'キャラの配色（ロゴの色とは別）': 'Character colors (separate from logo colors)',
    'インナーカラー': 'Inner color', 'メッシュ': 'Highlights',
    '髪': 'Hair', '髪型': 'Hairstyle', '前髪': 'Bangs', '顔': 'Face', '輪郭': 'Face shape', '眉': 'Brows', '目': 'Eyes',
    'まつ毛': 'Lashes', '口': 'Mouth', '体・衣装・ポーズ': 'Body, outfit & pose', '体型': 'Build', '衣装': 'Outfit',
    'ポーズ': 'Pose', 'アクセサリー': 'Accessories', 'キャラ画像（透過PNG推奨）': 'Character image (transparent PNG recommended)',
    '位置・大きさ': 'Position & size', '横': 'X', '縦': 'Y', '大きさ': 'Scale',
    '相棒・持ち物': 'Buddy & item', '相棒（キャラなしのときは真ん中に出るよ）': 'Buddy (centered when there is no character)',
    '持ち物': 'Item', '背景・枠・飾り': 'Background, frame & decor', '背景': 'Background', '背景画像': 'Background image',
    '枠': 'Frame', '下のマーク': 'Bottom mark', 'デコ': 'Decor', '保存': 'Save',
    '画像やフォントはブラウザの中だけで処理され、どこにも送信されません。': 'Images and fonts are processed only in your browser and are never uploaded.',
    '作ったロゴは自由に使えます。フォントファイルを読み込んだ場合は、そのフォントのライセンスに従ってください。': 'Logos you make are yours to use. If you load a font file, follow that font’s license.',
    '240pxの見え方': 'Preview at 240px', '180pxの見え方': 'Preview at 180px',
    // メッセージ
    '画像やフォントが大きくて、ブラウザへの自動保存に入りきらなかったよ。画像・フォント以外は保存済み。ぜんぶ残したいときは「設定を保存」でJSONにしてね。':
      'Images or fonts are too large for the browser’s autosave. Everything else was saved — use “Save settings” to keep it all as JSON.',
    '設定を読み込んだよ': 'Settings loaded', '設定ファイルが読めなかったよ…（{e}）': 'Couldn’t read the settings file ({e})',
    '{a}と同時につけられないから「{list}」をはずしたよ': 'Removed “{list}” — it can’t be combined with {a}',
    '下のマークを「AI用途アイコン」にしたよ': 'Bottom mark switched to “AI usage icons”',
    'フォントを読み込めなかったよ…': 'Couldn’t load the font', '画像を読み込めなかったよ…': 'Couldn’t load the image',
    'フォント「{n}」を使ってるよ': 'Using font “{n}”', '{s}pxのPNGを保存したよ': 'Saved a {s}px PNG',
    'PNGにできなかった…SVG保存を試してみて': 'Couldn’t make a PNG — try “Save SVG”', 'SVGを保存したよ': 'Saved SVG',
    'クリップボードにコピーしたよ': 'Copied to clipboard', 'このブラウザだとコピーできないみたい…PNG保存を使ってね': 'This browser can’t copy images — please use “Save PNG”',
    '入れるものを選んでね': 'Pick at least one file to include', '{n}ファイルをZIPにしたよ': 'Saved {n} files as a ZIP',
    'ZIPにできなかった…': 'Couldn’t make the ZIP', '設定を保存したよ': 'Settings saved', 'はじめの状態に戻したよ': 'Reset to defaults',
    '{label}「{name}」とは合わないよ': 'Doesn’t fit {label} “{name}”', '{label}が「{names}」のときだけ使えるよ': 'Only with {label}: {names}',
    '「{names}」のときだけ使えるよ': 'Only with: {names}',
    '旧バージョンの設定を移行したよ': 'Migrated settings from an older version',
    '新しいバージョンの設定だから、一部読めないかも': 'These settings are from a newer version — some parts may not load',
    '読めない値があったから初期値にしたよ（{x}）': 'Some values were invalid and were reset ({x})',
    '設定ファイルの形式じゃないみたい': 'This doesn’t look like a settings file',
    '背景画像を読み込んでね': 'Load a background image', 'キャラ画像を読み込んでね': 'Load a character image',
    // 色
    'メイン': 'Main', 'サブ': 'Sub', 'アクセント': 'Accent', '線': 'Line', '文字': 'Text', '強調文字': 'Highlight',
    'インナー': 'Inner', '肌': 'Skin', '服': 'Outfit', '服サブ': 'Outfit 2', '瞳': 'Iris', 'ほっぺ': 'Blush',
    // アクセのカテゴリ
    '頭': 'Head', '耳': 'Ears', '首': 'Neck',
  };

  L.t = (ja, vars) => {
    let s = L.lang === 'en' && EN[ja] ? EN[ja] : ja;
    if (vars) for (const k in vars) s = s.split(`{${k}}`).join(vars[k]);
    return s;
  };

  /* ---------- パーツ名 ---------- */
  const NAMES = {
    themes: { lavender: 'Lavender', mint: 'Mint', peach: 'Peach', soda: 'Soda', night: 'Night', lemon: 'Lemon' },
    charPalettes: { milktea: 'Milk tea', black: 'Black hair', pink: 'Pink', silver: 'Silver', brown: 'Brown', blue: 'Blue' },
    charPresets: { fem: 'Feminine', masc: 'Masculine', neutral: 'Neutral' },
    aiLabels: { cocreate: 'Co-created with AI', assist: 'AI-assisted', contains: 'Contains AI-generated assets', mostly: 'Mostly AI-generated', custom: 'Custom' },
    bg: { hills: 'Dreamy hills', dots: 'Dots', stripe: 'Stripes', burst: 'Sunburst', grad: 'Gradient', check: 'Checks', plain: 'Plain', image: 'Image' },
    frame: { double: 'Double ring', scallop: 'Frill', stitch: 'Stitch', square: 'Rounded square', star: 'Star', none: 'None' },
    face: { round: 'Round', oval: 'Oval', sharp: 'Sharp' },
    body: { slim: 'Slim', standard: 'Standard', broad: 'Broad' },
    outfit: { hoodie: 'Hoodie', sailor: 'Sailor', shirt: 'Shirt & tie', tee: 'T-shirt', jacket: 'Jacket' },
    hair: { short: 'Short', bob: 'Bob', long: 'Long', twin: 'Twin tails', pony: 'Ponytail', sidepony: 'Side tail', odango: 'Buns', buzz: 'Pixie', wolf: 'Wolf cut', mash: 'Mushroom', hime: 'Hime cut', wave: 'Wavy' },
    bangs: { zigzag: 'Choppy', patsun: 'Blunt', side: 'Side-swept', center: 'Center part', spiky: 'Spiky' },
    brow: { soft: 'Soft', straight: 'Straight', thick: 'Thick', worried: 'Worried', sharp: 'Determined', none: 'None' },
    lash: { normal: 'Normal', long: 'Long', bottom: 'Lower lashes', none: 'None' },
    eyes: { smile: 'Smiling', open: 'Open', kira: 'Sparkly', wink: 'Wink', jito: 'Half-lidded', gyu: 'Squeezed' },
    mouth: { laugh: 'Laugh', smile: 'Smile', omega: 'ω', o: 'Surprised', cat: 'Cat mouth', flat: 'Pout' },
    pose: { none: 'None', cheek: 'Chin on hand', peace: 'Peace sign' },
    acc: { catears: 'Cat ears', beret: 'Beret', ribbon: 'Ribbon', xpin: 'X hairpin', starpin: 'Star pin', glasses: 'Glasses', vr: 'VR headset', blush: 'Blush', bandage: 'Bandage', mole: 'Beauty mark', fang: 'Fang', earring: 'Earrings', headphones: 'Headphones', choker: 'Choker' },
    sidekick: { robot: 'AI robot', cat: 'Cat', ghost: 'Ghost', none: 'None' },
    prop: { laptop: 'Laptop', tablet: 'Tablet', gamepad: 'Gamepad', mug: 'Mug', none: 'None' },
    plate: { cloud: 'Cloud', band: 'Banner', round: 'Rounded', none: 'None' },
    badge: { gearpen: 'Gear & pen', usage: 'AI usage icons', heart: 'Heart', star: 'Star', code: '</>', paw: 'Paw', none: 'None' },
    deco: { sparkle: 'Sparkles', speed: 'Action lines', hearts: 'Hearts', notes: 'Notes', wave: 'Wavy underline' },
    aiUses: {},
  };
  L.nameOf = (cat, item) => {
    if (!item) return '';
    if (L.lang !== 'en') return item.name;
    return (typeof item.en === 'string' && item.en) || (NAMES[cat] && NAMES[cat][item.id]) || item.name;
  };

  /* ---------- 画面の [data-i18n] を今の言語にする ---------- */
  L.applyI18n = (root = document) => {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      if (!el.dataset.ja) el.dataset.ja = el.textContent.trim();
      el.textContent = L.t(el.dataset.ja);
    });
    root.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      if (!el.dataset.jaAlt) el.dataset.jaAlt = el.getAttribute('alt');
      el.setAttribute('alt', L.t(el.dataset.jaAlt));
    });
    document.documentElement.lang = L.lang;
    document.title = L.t('ロゴジェネレーター');
  };
})();
