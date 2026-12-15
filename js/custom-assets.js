/* ============================================================
 *  自分で素材を追加するファイル
 *  ここに書いたパーツは、選択肢の最後に自動で並ぶよ。
 *  座標や項目の意味は README.md の「素材の追加」を見てね。
 * ============================================================ */
(function () {
  const L = window.LOGO;

  // ▼ 例1：下のマークに「音符」を追加（コメントを外すと有効）
  // L.parts.badge.push({
  //   id: 'my-note', name: '音符',
  //   render: ({ p }) => `
  //     <ellipse cx="490" cy="912" rx="20" ry="15" fill="${p.main}"/>
  //     <path d="M508 910 L508 862 L534 872" fill="none" stroke="${p.main}" stroke-width="8" stroke-linecap="round"/>`,
  // });

  // ▼ 例2：アクセサリーを追加（カテゴリ・重なり順・排他・対応髪型・位置補正つき）
  // L.parts.acc.push({
  //   id: 'my-crown', name: 'ティアラ',
  //   category: 'head',                 // head / face / ear / neck
  //   layer: 'front',                   // back / neck / face / front / hand
  //   excludes: ['beret', 'catears'],   // 同時につけられないもの
  //   hair: { exclude: ['odango'] },    // この髪型では使えない（only: [...] で「これだけ」も可）
  //   offset: { hair: { mash: [0, 12] } }, // マッシュのときだけ少し下げる
  //   render: ({ p }) => `<path d="M-50 -150 L-30 -185 L0 -160 L30 -185 L50 -150Z" fill="${p.accent}" stroke="${p.dark}" stroke-width="6" stroke-linejoin="round"/>`,
  // });

  // ▼ 例3：PNG画像をアクセサリーとして追加
  //   PNG書き出しにも載せるため、画像は data URL（data:image/png;base64,...）で書いてね。
  //   tools/to-dataurl.html に画像をドロップすると変換できるよ。
  // L.parts.acc.push({
  //   id: 'my-hat', name: 'ぼうし', category: 'head', layer: 'front',
  //   render: () => `<image href="data:image/png;base64,....." x="-150" y="-260" width="300" height="200"/>`,
  // });

  // ▼ 例4：AI使用表記の定型文を追加
  // L.aiLabels.splice(L.aiLabels.length - 1, 0, {
  //   id: 'my-label', name: 'AI翻訳',
  //   ja: { accent: 'AI', line1: '翻訳を', line2: '使っています' },
  //   en: { accent: 'AI', line1: ' Translated', line2: 'Text' },
  // });
})();
