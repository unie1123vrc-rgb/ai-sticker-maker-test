/* ============================================================
 *  ロゴジェネレーター 同梱素材（すべてSVGで描画）
 *
 *  座標系
 *    キャンバス全体 : 1000 x 1000（中心 500,500）
 *    キャラのパーツ : 顔の中心 = (0,0) のローカル座標
 *
 *  render(ctx) の ctx
 *    ctx.p  : 色（ロゴ色 + キャラ色）
 *             ロゴ: main sub accent dark text textAccent
 *             キャラ: hair inner mesh skin outfit outfit2 eye cheek
 *             自動: hairShade(髪の影) / backHair(後ろ髪の色)
 *    ctx.u  : pattern / gradient / clipPath の id の頭に付ける文字列
 *    ctx.st : 現在の設定（ctx.P = st.parts）
 *    ctx.w  : 体の肩幅（体型で変わる）
 * ============================================================ */
(function () {
  const L = (window.LOGO = window.LOGO || {});

  /* ---------- 色ユーティリティ ---------- */
  const hex2rgb = (h) => {
    h = String(h || '#000').replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgb2hex = (r, g, b) =>
    '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  L.mix = (a, b, t) => {
    const A = hex2rgb(a), B = hex2rgb(b);
    return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  };
  L.lighten = (c, t) => L.mix(c, '#ffffff', t);
  L.darken = (c, t) => L.mix(c, '#000000', t);

  const ol = (p, w = 7) => `stroke="${p.dark}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  L.ol = ol;

  /* ---------- 図形ジェネレータ ---------- */
  L.gear = (cx, cy, ro, ri, n) => {
    const s = (Math.PI * 2) / n, pts = [];
    const P = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    for (let i = 0; i < n; i++) { const a = i * s; pts.push(P(ri, a - s * 0.34), P(ro, a - s * 0.2), P(ro, a + s * 0.2), P(ri, a + s * 0.34)); }
    return 'M' + pts.join(' L') + 'Z';
  };
  L.star = (cx, cy, R, r, n = 5, rot = -90) => {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = ((rot + (i * 180) / n) * Math.PI) / 180, rr = i % 2 ? r : R;
      pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
    }
    return 'M' + pts.join(' L') + 'Z';
  };
  L.scallop = (cx, cy, R, n) => {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([(cx + R * Math.cos(a)).toFixed(1), (cy + R * Math.sin(a)).toFixed(1)]); }
    const r = (R * Math.sin(Math.PI / n)).toFixed(1);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i <= n; i++) { const q = pts[i % n]; d += ` A${r} ${r} 0 0 1 ${q[0]} ${q[1]}`; }
    return d + 'Z';
  };
  L.sparkle = (x, y, s) =>
    `M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z`;
  L.heart = (x, y, s) =>
    `M${x} ${y + s * 0.9} C${x - s * 1.6} ${y - s * 0.1} ${x - s * 0.9} ${y - s * 1.3} ${x} ${y - s * 0.45} C${x + s * 0.9} ${y - s * 1.3} ${x + s * 1.6} ${y - s * 0.1} ${x} ${y + s * 0.9}Z`;
  const mirror = (svg) => `<g transform="scale(-1 1)">${svg}</g>`;
  const both = (svg) => svg + mirror(svg);

  /* ============================================================
   *  ロゴのテーマ（ロゴ側の色だけ。キャラの色は変えない）
   * ============================================================ */
  L.themes = [
    { id: 'lavender', name: 'ラベンダー', colors: { main: '#9b7fd1', sub: '#ddd2f5', accent: '#8fdcc5', dark: '#2d2745', text: '#2d2745', textAccent: '#8b5fc9' } },
    { id: 'mint', name: 'ミント', colors: { main: '#4fbf9f', sub: '#d3f1e8', accent: '#b59ae8', dark: '#233a36', text: '#233a36', textAccent: '#2fa383' } },
    { id: 'peach', name: 'ピーチ', colors: { main: '#f0879d', sub: '#ffe1e7', accent: '#ffd166', dark: '#4a2a33', text: '#4a2a33', textAccent: '#e8587a' } },
    { id: 'soda', name: 'ソーダ', colors: { main: '#4c9be8', sub: '#d7eaff', accent: '#ffd166', dark: '#1f2d45', text: '#1f2d45', textAccent: '#2f7fd6' } },
    { id: 'night', name: 'ナイト', colors: { main: '#7c6cf0', sub: '#3a3470', accent: '#ff8fc8', dark: '#14122a', text: '#14122a', textAccent: '#7c6cf0' } },
    { id: 'lemon', name: 'レモン', colors: { main: '#f2b632', sub: '#fff4cc', accent: '#7cd4f0', dark: '#3d3320', text: '#3d3320', textAccent: '#e0941a' } },
  ];
  L.logoColorKeys = { main: 'メイン', sub: 'サブ', accent: 'アクセント', dark: '線', text: '文字', textAccent: '強調文字' };

  /* ============================================================
   *  キャラの配色（テーマとは別管理）
   * ============================================================ */
  L.charPalettes = [
    { id: 'milktea', name: 'ミルクティー', colors: { hair: '#e8d2b4', inner: '#9b7fd1', mesh: '#ffffff', skin: '#ffeadf', outfit: '#efe8fb', outfit2: '#9b7fd1', eye: '#4a3b78', cheek: '#ff9fb4' } },
    { id: 'black', name: '黒髪', colors: { hair: '#2f2c3a', inner: '#5aa7e6', mesh: '#8fdcc5', skin: '#ffeadf', outfit: '#f5f5f8', outfit2: '#2f3b66', eye: '#3a3550', cheek: '#ffa3b5' } },
    { id: 'pink', name: 'ピンク', colors: { hair: '#f6a9c4', inner: '#fff0a8', mesh: '#ffffff', skin: '#ffece2', outfit: '#fff2f6', outfit2: '#f0879d', eye: '#c2406a', cheek: '#ff8fa6' } },
    { id: 'silver', name: '銀髪', colors: { hair: '#dfe3ee', inner: '#a58bea', mesh: '#7fd6e8', skin: '#fff0e8', outfit: '#2f2f45', outfit2: '#a58bea', eye: '#4c6fd6', cheek: '#ffa8bc' } },
    { id: 'brown', name: 'ブラウン', colors: { hair: '#7a4b3a', inner: '#e8a35c', mesh: '#f2d2a2', skin: '#ffe6d6', outfit: '#f6efe4', outfit2: '#4f7a5a', eye: '#6b3a2a', cheek: '#ff9f9f' } },
    { id: 'blue', name: 'ブルー', colors: { hair: '#4a6fd8', inner: '#8fe0e8', mesh: '#ffffff', skin: '#ffece0', outfit: '#eef4ff', outfit2: '#4a6fd8', eye: '#2a3f99', cheek: '#ffa3b5' } },
  ];
  L.charColorKeys = { hair: '髪', inner: 'インナー', mesh: 'メッシュ', skin: '肌', outfit: '服', outfit2: '服サブ', eye: '瞳', cheek: 'ほっぺ' };

  /* ============================================================
   *  キャラタイプ（パーツの組み合わせのお手本。選べるパーツは制限しない）
   * ============================================================ */
  L.charPresets = [
    { id: 'fem', name: '女性風', parts: { hair: 'short', bangs: 'zigzag', face: 'round', brow: 'soft', lash: 'normal', eyes: 'smile', mouth: 'laugh', body: 'standard', outfit: 'hoodie', pose: 'cheek' } },
    { id: 'masc', name: '男性風', parts: { hair: 'wolf', bangs: 'spiky', face: 'sharp', brow: 'thick', lash: 'none', eyes: 'open', mouth: 'smile', body: 'broad', outfit: 'jacket', pose: 'peace' } },
    { id: 'neutral', name: '中性的', parts: { hair: 'mash', bangs: 'side', face: 'oval', brow: 'straight', lash: 'normal', eyes: 'open', mouth: 'omega', body: 'slim', outfit: 'tee', pose: 'none' } },
  ];

  L.parts = {};

  /* ============================================================
   *  背景（0..1000 全面。枠の形で切り抜かれる）
   * ============================================================ */
  L.parts.bg = [
    { id: 'hills', name: 'ゆめかわ丘', render: ({ p }) => `
      <rect width="1000" height="1000" fill="${L.lighten(p.sub, 0.15)}"/>
      <path d="M0 560 C180 430 360 470 500 520 C650 570 820 470 1000 430 V1000 H0Z" fill="${L.lighten(p.accent, 0.35)}"/>
      <path d="M0 770 C220 705 380 745 520 765 C700 790 850 725 1000 740 V1000 H0Z" fill="${L.lighten(p.sub, 0.4)}"/>` },
    { id: 'dots', name: 'ドット', render: ({ p, u }) => `
      <defs><pattern id="${u}dots" width="70" height="70" patternUnits="userSpaceOnUse">
        <circle cx="17" cy="17" r="8" fill="#fff" opacity=".7"/><circle cx="52" cy="52" r="8" fill="#fff" opacity=".7"/></pattern></defs>
      <rect width="1000" height="1000" fill="${p.sub}"/><rect width="1000" height="1000" fill="url(#${u}dots)"/>` },
    { id: 'stripe', name: 'ストライプ', render: ({ p, u }) => `
      <defs><pattern id="${u}st" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="28" height="56" fill="${L.lighten(p.main, 0.55)}"/></pattern></defs>
      <rect width="1000" height="1000" fill="${L.lighten(p.sub, 0.3)}"/><rect width="1000" height="1000" fill="url(#${u}st)"/>` },
    { id: 'burst', name: 'サンバースト', render: ({ p }) => {
      let d = '';
      for (let i = 0; i < 28; i += 2) {
        const a1 = (i * Math.PI * 2) / 28, a2 = ((i + 1) * Math.PI * 2) / 28;
        d += `M500 430 L${(500 + 1000 * Math.cos(a1)).toFixed(1)} ${(430 + 1000 * Math.sin(a1)).toFixed(1)} L${(500 + 1000 * Math.cos(a2)).toFixed(1)} ${(430 + 1000 * Math.sin(a2)).toFixed(1)}Z `;
      }
      return `<rect width="1000" height="1000" fill="${L.lighten(p.sub, 0.2)}"/><path d="${d}" fill="${L.lighten(p.main, 0.6)}" opacity=".7"/>`;
    } },
    { id: 'grad', name: 'グラデ', render: ({ p, u }) => `
      <defs><linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${L.lighten(p.main, 0.45)}"/><stop offset="1" stop-color="${L.lighten(p.accent, 0.5)}"/></linearGradient></defs>
      <rect width="1000" height="1000" fill="url(#${u}g)"/>` },
    { id: 'check', name: 'チェック', render: ({ p, u }) => `
      <defs><pattern id="${u}ck" width="100" height="100" patternUnits="userSpaceOnUse">
        <rect width="50" height="50" fill="${L.lighten(p.accent, 0.55)}"/><rect x="50" y="50" width="50" height="50" fill="${L.lighten(p.accent, 0.55)}"/></pattern></defs>
      <rect width="1000" height="1000" fill="${L.lighten(p.sub, 0.35)}"/><rect width="1000" height="1000" fill="url(#${u}ck)"/>` },
    { id: 'plain', name: '無地', render: ({ p }) => `<rect width="1000" height="1000" fill="${p.sub}"/>` },
    { id: 'image', name: '画像', render: ({ p, img }) => img.bg
      ? `<rect width="1000" height="1000" fill="${p.sub}"/><image href="${img.bg}" x="0" y="0" width="1000" height="1000" preserveAspectRatio="xMidYMid slice"/>`
      : `<rect width="1000" height="1000" fill="${p.sub}"/><text x="500" y="300" font-size="70" text-anchor="middle" fill="${p.dark}" opacity=".5" font-family="sans-serif">${L.esc(L.t ? L.t('背景画像を読み込んでね') : '背景画像を読み込んでね')}</text>` },
  ];

  /* ============================================================
   *  枠（clip = 中身の形 / back = 下地 / front = 上に重ねる線）
   * ============================================================ */
  L.parts.frame = [
    { id: 'double', name: '二重丸',
      clip: () => `<circle cx="500" cy="500" r="448"/>`,
      back: ({ p }) => `<circle cx="500" cy="500" r="490" fill="${p.main}"/><circle cx="500" cy="500" r="466" fill="#fff"/>`,
      front: ({ p }) => `<circle cx="500" cy="500" r="448" fill="none" stroke="${L.lighten(p.main, 0.4)}" stroke-width="4"/>` },
    { id: 'scallop', name: 'フリル',
      clip: () => `<circle cx="500" cy="500" r="440"/>`,
      back: ({ p }) => `<path d="${L.scallop(500, 500, 466, 30)}" fill="${p.main}"/><circle cx="500" cy="500" r="456" fill="#fff"/>`,
      front: ({ p }) => `<circle cx="500" cy="500" r="448" fill="none" stroke="${p.main}" stroke-width="6" stroke-dasharray="0.1 16" stroke-linecap="round"/>` },
    { id: 'stitch', name: 'ステッチ',
      clip: () => `<circle cx="500" cy="500" r="476"/>`,
      back: ({ p }) => `<circle cx="500" cy="500" r="492" fill="${p.dark}"/>`,
      front: () => `<circle cx="500" cy="500" r="452" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="18 13" stroke-linecap="round"/>` },
    { id: 'square', name: '角丸',
      clip: () => `<rect x="54" y="54" width="892" height="892" rx="140"/>`,
      back: ({ p }) => `<rect x="12" y="12" width="976" height="976" rx="180" fill="${p.main}"/><rect x="36" y="36" width="928" height="928" rx="158" fill="#fff"/>`,
      front: () => '' },
    { id: 'star', name: 'スター',
      clip: () => `<circle cx="500" cy="500" r="430"/>`,
      back: ({ p }) => `<path d="${L.star(500, 500, 500, 440, 16, -90)}" fill="${p.main}" stroke="${p.main}" stroke-width="10" stroke-linejoin="round"/><circle cx="500" cy="500" r="445" fill="#fff"/>`,
      front: () => '' },
    { id: 'none', name: 'なし',
      clip: () => `<circle cx="500" cy="500" r="490"/>`, back: () => '', front: () => '' },
  ];

  /* ============================================================
   *  キャラ：輪郭・体型
   * ============================================================ */
  L.parts.face = [
    { id: 'round', name: 'まる', d: 'M-118 15 A118 112 0 1 0 118 15 A118 112 0 1 0 -118 15Z' },
    { id: 'oval', name: 'たまご', d: 'M-114 5 C-114 -70 -60 -98 0 -98 C60 -98 114 -70 114 5 C114 72 70 128 0 132 C-70 128 -114 72 -114 5Z' },
    { id: 'sharp', name: 'シャープ', d: 'M-116 5 C-116 -72 -60 -98 0 -98 C60 -98 116 -72 116 5 C116 58 62 112 0 130 C-62 112 -116 58 -116 5Z' },
  ];
  L.head = ({ p, P }) => {
    const f = L.find('face', P.face);
    return `<ellipse cx="-114" cy="32" rx="20" ry="26" fill="${p.skin}" ${ol(p)}/>
      <ellipse cx="114" cy="32" rx="20" ry="26" fill="${p.skin}" ${ol(p)}/>
      <path d="${f.d}" fill="${p.skin}" ${ol(p)}/>`;
  };

  L.parts.body = [
    { id: 'slim', name: '細め', w: 145 },
    { id: 'standard', name: 'ふつう', w: 170 },
    { id: 'broad', name: 'がっしり', w: 198 },
  ];
  const torso = (w) => `M${-w} 345 C${-w - 5} 238 ${-w * 0.7} 168 0 163 C${w * 0.7} 168 ${w + 5} 238 ${w} 345Z`;
  const neck = (p) => `<path d="M-30 112 L-30 168 Q0 182 30 168 L30 112Z" fill="${L.darken(p.skin, 0.06)}" ${ol(p, 6)}/>`;

  /* ============================================================
   *  キャラ：衣装（ctx.w = 肩幅）
   * ============================================================ */
  L.parts.outfit = [
    { id: 'hoodie', name: 'パーカー', render: ({ p, w }) => `
      <path d="${torso(w)}" fill="${p.outfit}" ${ol(p)}/>${neck(p)}
      <path d="M-122 192 C-80 150 80 150 122 192 C90 218 40 228 0 224 C-40 228 -90 218 -122 192Z" fill="${L.lighten(p.outfit, 0.5)}" ${ol(p, 6)}/>
      <path d="M-26 218 L-32 285 M26 218 L32 285" stroke="${p.dark}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="-32" cy="290" r="7" fill="${p.outfit2}" ${ol(p, 4)}/><circle cx="32" cy="290" r="7" fill="${p.outfit2}" ${ol(p, 4)}/>` },
    { id: 'sailor', name: 'セーラー', render: ({ p, w }) => `
      <path d="${torso(w)}" fill="${p.outfit}" ${ol(p)}/>${neck(p)}
      <path d="M-46 166 L0 246 L46 166Z" fill="${p.skin}" ${ol(p, 5)}/>
      ${both(`<path d="M-130 182 L-48 165 L0 248 L-24 268 L-66 196 L-122 212Z" fill="${p.outfit2}" ${ol(p, 6)}/>
              <path d="M-116 200 L-62 188 L-16 260" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`)}
      <path d="M0 262 L-40 245 L-34 290Z M0 262 L40 245 L34 290Z" fill="${p.main}" ${ol(p, 5)}/>
      <circle cx="0" cy="262" r="10" fill="${p.main}" ${ol(p, 5)}/>` },
    { id: 'shirt', name: 'シャツ+タイ', render: ({ p, w }) => `
      <path d="${torso(w)}" fill="${p.outfit}" ${ol(p)}/>${neck(p)}
      <path d="M-42 166 L0 210 L42 166Z" fill="${p.skin}" ${ol(p, 5)}/>
      <path d="M-10 206 L10 206 L8 224 L-8 224Z M-8 224 L8 224 L16 305 L0 322 L-16 305Z" fill="${p.outfit2}" ${ol(p, 5)}/>
      ${both(`<path d="M-48 164 L-6 206 L-30 228 L-72 180Z" fill="${L.lighten(p.outfit, 0.6)}" ${ol(p, 5)}/>`)}` },
    { id: 'tee', name: 'Tシャツ', render: ({ p, w }) => `
      <path d="${torso(w)}" fill="${p.outfit}" ${ol(p)}/>${neck(p)}
      <path d="M-56 168 Q0 214 56 168" fill="none" stroke="${p.outfit2}" stroke-width="12" stroke-linecap="round"/>
      <path d="M-56 168 Q0 214 56 168" fill="none" ${ol(p, 4)}/>
      <path d="${L.star(62, 268, 26, 11)}" fill="${p.outfit2}" ${ol(p, 4)}/>` },
    { id: 'jacket', name: 'ジャケット', render: ({ p, w }) => `
      <path d="${torso(w)}" fill="${p.outfit}" ${ol(p)}/>
      <path d="M-58 168 L0 345 L58 168Z" fill="${p.outfit2}" ${ol(p, 5)}/>${neck(p)}
      <path d="M-40 168 Q0 196 40 168" fill="none" ${ol(p, 5)}/>
      ${both(`<path d="M-62 166 L-18 270 L-46 250 L-86 196Z" fill="${L.darken(p.outfit, 0.12)}" ${ol(p, 5)}/>`)}
      <path d="M-60 300 L-60 345 M60 300 L60 345" ${ol(p, 4)}/>` },
  ];

  /* ============================================================
   *  キャラ：髪型（後ろ髪 back / 横髪 side）と前髪（bangs）
   *  side: 数値 = 横髪の長さ, 0 = なし, 'hime' = 姫カット
   * ============================================================ */
  const B = {
    short: 'M-142 50 C-155 -110 -70 -160 0 -160 C75 -160 155 -110 142 50 C138 95 120 120 100 130 L-100 130 C-122 118 -138 95 -142 50Z',
    bob: 'M-150 40 C-160 -115 -70 -162 0 -162 C75 -162 160 -115 150 40 C148 110 152 150 122 178 C92 190 62 172 40 160 L-40 160 C-62 172 -92 190 -122 178 C-152 150 -148 110 -150 40Z',
    long: 'M-150 40 C-162 -115 -70 -162 0 -162 C75 -162 162 -115 150 40 C165 140 190 230 175 300 L-175 300 C-190 230 -165 140 -150 40Z',
    buzz: 'M-128 20 C-140 -110 -65 -152 0 -152 C70 -152 140 -110 128 20 C125 60 118 80 112 85 L-112 85 C-118 80 -125 60 -128 20Z',
    wolf: 'M-150 30 C-160 -115 -70 -162 0 -162 C75 -162 160 -115 150 30 L168 118 L138 108 L152 178 L118 150 L112 205 L-112 205 L-118 150 L-152 178 L-138 108 L-168 118Z',
    wave: 'M-150 40 C-162 -115 -70 -162 0 -162 C75 -162 162 -115 150 40 C175 80 150 110 172 150 C195 190 160 222 182 260 C195 290 170 305 150 300 L-150 300 C-170 305 -195 290 -182 260 C-160 222 -195 190 -172 150 C-150 110 -175 80 -150 40Z',
    mash: 'M-152 60 C-165 -120 -70 -168 0 -168 C70 -168 165 -120 152 60 C150 100 130 118 110 120 L-110 120 C-130 118 -150 100 -152 60Z',
  };
  const backPath = (d) => ({ p }) => `<path d="${d}" fill="${p.backHair}" ${ol(p)}/>`;
  const tail = 'M-118 -40 C-215 -45 -240 100 -205 240 C-192 190 -172 155 -176 105 C-180 45 -150 12 -118 -8Z';

  L.parts.hair = [
    { id: 'short', name: 'ショート', side: 95, back: backPath(B.short) },
    { id: 'bob', name: 'ボブ', side: 160, back: backPath(B.bob) },
    { id: 'long', name: 'ロング', side: 190, back: backPath(B.long) },
    { id: 'twin', name: 'ツインテ', side: 120, back: ({ p }) => `
        <path d="${tail}" fill="${p.hair}" ${ol(p)}/><path d="${tail}" transform="scale(-1 1)" fill="${p.hair}" ${ol(p)}/>
        <path d="${B.short}" fill="${p.backHair}" ${ol(p)}/>
        <circle cx="-128" cy="-30" r="17" fill="${p.main}" ${ol(p, 6)}/><circle cx="128" cy="-30" r="17" fill="${p.main}" ${ol(p, 6)}/>` },
    { id: 'pony', name: 'ポニテ', side: 100, back: ({ p }) => `
        <path d="M60 -140 C190 -170 230 -40 200 90 C190 50 170 10 140 -10 C150 -60 120 -110 60 -120Z" fill="${p.hair}" ${ol(p)}/>
        <path d="${B.short}" fill="${p.backHair}" ${ol(p)}/><circle cx="96" cy="-132" r="16" fill="${p.main}" ${ol(p, 6)}/>` },
    { id: 'sidepony', name: 'サイドテール', side: 95, back: ({ p }) => `
        <path d="M-110 -60 C-205 -62 -232 80 -198 232 C-182 172 -166 122 -160 62 C-160 12 -140 -20 -115 -30Z" fill="${p.hair}" ${ol(p)}/>
        <path d="${B.short}" fill="${p.backHair}" ${ol(p)}/><circle cx="-126" cy="-48" r="16" fill="${p.main}" ${ol(p, 6)}/>` },
    { id: 'odango', name: 'おだんご', side: 100, back: ({ p }) => `
        ${both(`<circle cx="-104" cy="-148" r="48" fill="${p.hair}" ${ol(p)}/><path d="M-130 -150 Q-104 -182 -78 -150" fill="none" ${ol(p, 4)}/>`)}
        <path d="${B.short}" fill="${p.backHair}" ${ol(p)}/>` },
    { id: 'buzz', name: 'ベリーショート', side: 0, back: backPath(B.buzz) },
    { id: 'wolf', name: 'ウルフ', side: 140, back: backPath(B.wolf) },
    { id: 'mash', name: 'マッシュ', side: 70, back: backPath(B.mash) },
    { id: 'hime', name: '姫カット', side: 'hime', back: backPath(B.long) },
    { id: 'wave', name: 'ふわウェーブ', side: 170, back: backPath(B.wave) },
  ];

  L.sideHair = ({ p }, side) => {
    if (!side) return '';
    if (side === 'hime') return both(`<path d="M-134 -10 L-134 128 L-96 128 L-96 24Z" fill="${p.hair}" ${ol(p)}/>`);
    const n = side;
    return both(`<path d="M-130 0 C-150 60 -142 ${n - 20} -120 ${n} C-112 ${n - 60} -106 ${n - 110} -100 20Z" fill="${p.hair}" ${ol(p)}/>`);
  };

  const CAP = 'M-132 40 C-148 -95 -65 -142 5 -140 C85 -138 148 -88 130 40';
  L.parts.bangs = [
    { id: 'zigzag', name: 'ギザ前髪', d: CAP + ' C122 20 115 5 108 -8 L96 30 C88 5 78 -15 62 -32 L48 12 C38 -12 25 -30 8 -42 L-8 8 C-18 -18 -32 -32 -48 -38 L-58 10 C-72 -12 -88 -24 -102 -28 L-106 20 C-115 10 -125 20 -132 40Z' },
    { id: 'patsun', name: 'ぱっつん', d: CAP + ' C124 18 118 2 110 -6 L-110 -6 C-118 2 -124 18 -132 40Z',
      extra: ({ p }) => `<path d="M-70 -6 L-64 -28 M-20 -6 L-16 -30 M30 -6 L34 -28 M78 -6 L82 -24" fill="none" ${ol(p, 4)}/>` },
    { id: 'side', name: '流し前髪', d: CAP + ' C124 0 118 -20 110 -36 C60 -30 10 -25 -30 -18 C-60 -12 -90 10 -100 30 L-110 8 C-118 20 -126 30 -132 40Z' },
    { id: 'center', name: 'センター分け', d: CAP + ' C120 0 100 -50 40 -80 C20 -90 8 -100 0 -116 C-8 -100 -20 -90 -40 -80 C-100 -50 -120 0 -132 40Z' },
    { id: 'spiky', name: 'ツンツン', d: CAP + ' L112 -18 L86 12 L62 -40 L32 -6 L2 -54 L-28 -6 L-58 -42 L-84 12 L-110 -18Z' },
  ];
  const SHINE = `<path d="M-82 -96 Q-32 -124 22 -114" stroke="#fff" stroke-width="9" opacity=".75" fill="none" stroke-linecap="round"/><path d="M40 -112 L58 -108" stroke="#fff" stroke-width="9" opacity=".75" stroke-linecap="round"/>`;
  L.bangs = (ctx) => {
    const { p, u, st } = ctx;
    const b = L.find('bangs', st.parts.bangs);
    let s = `<path d="${b.d}" fill="${p.hair}" ${ol(p)}/>`;
    if (st.char.hairFx.mesh) {
      s += `<clipPath id="${u}bang"><path d="${b.d}"/></clipPath><g clip-path="url(#${u}bang)" fill="${p.mesh}">
        <path d="M-74 -126 C-86 -76 -84 -30 -74 10 L-58 -40 C-56 -80 -60 -110 -64 -128Z"/>
        <path d="M44 -132 C60 -84 62 -40 54 0 L70 -60 C72 -96 66 -120 56 -134Z"/></g>
        <path d="${b.d}" fill="none" ${ol(p)}/>`;
    }
    if (b.extra) s += b.extra(ctx);
    return s + SHINE;
  };
  /* インナーカラーの差し色（右側のひと房） */
  L.innerStrand = ({ p }) => `<path d="M102 -62 C130 0 136 60 120 122 C110 90 102 60 94 22Z" fill="${p.inner}" ${ol(p, 6)}/>`;

  /* ============================================================
   *  キャラ：眉（前髪の上に描く）
   * ============================================================ */
  const brow = (d, w = 6) => ({ p }) => both(`<path d="${d}" fill="none" ${ol(p, w)}/>`);
  L.parts.brow = [
    { id: 'soft', name: 'ふんわり', render: brow('M-74 -8 Q-50 -20 -26 -12') },
    { id: 'straight', name: 'まっすぐ', render: brow('M-74 -12 L-26 -12', 7) },
    { id: 'thick', name: '太眉', render: brow('M-76 -6 Q-50 -22 -22 -12', 11) },
    { id: 'worried', name: '困り眉', render: brow('M-74 -6 Q-50 -10 -26 -24') },
    { id: 'sharp', name: 'キリッ', render: brow('M-76 -22 Q-50 -16 -24 -4', 8) },
    { id: 'none', name: 'なし', render: () => '' },
  ];

  /* ---------- まつ毛（目の描き方に影響） ---------- */
  L.parts.lash = [
    { id: 'normal', name: 'ふつう' },
    { id: 'long', name: '長め' },
    { id: 'bottom', name: '下まつ毛' },
    { id: 'none', name: 'なし' },
  ];
  const lashFlicks = (p, x, lash, closed) => {
    const s = x > 0 ? 1 : -1;
    if (lash === 'none') return '';
    let out = closed ? `<path d="M${x + s * 26} 38 L${x + s * 36} 30" ${ol(p, 6)}/>` : `<path d="M${x + s * 27} 12 L${x + s * 38} 2" ${ol(p, 6)}/>`;
    if (lash === 'long') out += closed ? `<path d="M${x + s * 20} 28 L${x + s * 28} 18" ${ol(p, 5)}/>` : `<path d="M${x + s * 29} 20 L${x + s * 41} 15" ${ol(p, 5)}/>`;
    if (lash === 'bottom' && !closed) out += `<path d="M${x + s * 8} 62 L${x + s * 11} 70 M${x + s * 18} 58 L${x + s * 24} 65" ${ol(p, 4)}/>`;
    return out;
  };

  /* ============================================================
   *  キャラ：目（左目 x=-48 / 右目 x=48, y≈30）
   * ============================================================ */
  const eyeClosed = (p, x, lash) => `<path d="M${x - 26} 38 Q${x} 6 ${x + 26} 38" fill="none" ${ol(p, lash === 'none' ? 7 : 9)}/>` + lashFlicks(p, x, lash, true);
  const eyeOpen = (p, x, lash, star) => `
    <ellipse cx="${x}" cy="32" rx="21" ry="28" fill="${p.eye}" ${ol(p, 5)}/>
    <ellipse cx="${x}" cy="42" rx="13" ry="14" fill="${L.lighten(p.eye, 0.3)}"/>
    ${star ? `<path d="${L.sparkle(x - 5, 22, 13)}" fill="#fff"/>` : `<circle cx="${x - 7}" cy="20" r="7.5" fill="#fff"/>`}
    <circle cx="${x + 8}" cy="45" r="3.5" fill="#fff"/>
    <path d="M${x - 29} 12 Q${x} -4 ${x + 29} 10" fill="none" ${ol(p, lash === 'none' ? 5 : 8)}/>` + lashFlicks(p, x, lash, false);
  const eyeX = (p, x) => { const s = x > 0 ? -1 : 1; return `<path d="M${x - 20 * s} 16 L${x + 12 * s} 32 L${x - 20 * s} 48" fill="none" ${ol(p, 8)}/>`; };
  L.parts.eyes = [
    { id: 'smile', name: 'にっこり', render: ({ p, P }) => eyeClosed(p, -48, P.lash) + eyeClosed(p, 48, P.lash) },
    { id: 'open', name: 'ぱっちり', render: ({ p, P }) => eyeOpen(p, -48, P.lash) + eyeOpen(p, 48, P.lash) },
    { id: 'kira', name: 'キラキラ', render: ({ p, P }) => eyeOpen(p, -48, P.lash, true) + eyeOpen(p, 48, P.lash, true) },
    { id: 'wink', name: 'ウインク', render: ({ p, P }) => eyeOpen(p, -48, P.lash) + eyeClosed(p, 48, P.lash) },
    { id: 'jito', name: 'ジト目', render: ({ p }) => [-48, 48].map((x) => `
        <path d="M${x - 22} 26 A22 24 0 0 0 ${x + 22} 26Z" fill="${p.eye}" ${ol(p, 5)}/>
        <circle cx="${x - 6}" cy="36" r="5" fill="#fff"/>
        <path d="M${x - 28} 24 L${x + 28} 24" ${ol(p, 9)}/>`).join('') },
    { id: 'gyu', name: 'ぎゅっ', render: ({ p }) => eyeX(p, -48) + eyeX(p, 48) },
  ];

  /* ---------- 口（y≈80） ---------- */
  L.parts.mouth = [
    { id: 'laugh', name: '大笑い', render: ({ p }) => `
        <path d="M-30 66 Q0 72 30 66 Q24 112 0 112 Q-24 112 -30 66Z" fill="#c2405f" ${ol(p, 6)}/>
        <path d="M-17 101 Q0 86 17 101 Q10 110 0 110 Q-10 110 -17 101Z" fill="#ff8fa6"/>` },
    { id: 'smile', name: 'にこっ', render: ({ p }) => `<path d="M-20 76 Q0 94 20 76" fill="none" ${ol(p, 7)}/>` },
    { id: 'omega', name: 'ω', render: ({ p }) => `<path d="M-26 76 Q-13 92 0 76 Q13 92 26 76" fill="none" ${ol(p, 6)}/>` },
    { id: 'o', name: 'ぽかん', render: ({ p }) => `<ellipse cx="0" cy="84" rx="11" ry="14" fill="#c2405f" ${ol(p, 5)}/>` },
    { id: 'cat', name: 'ねこ口', render: ({ p }) => `
        <path d="M-26 72 Q-13 86 0 72 Q13 86 26 72 Q20 106 0 106 Q-20 106 -26 72Z" fill="#c2405f" ${ol(p, 6)}/>
        <path d="M-12 98 Q0 90 12 98 Q6 104 0 104 Q-6 104 -12 98Z" fill="#ff8fa6"/>` },
    { id: 'flat', name: 'むっ', render: ({ p }) => `<path d="M-14 84 L14 84" ${ol(p, 7)}/>` },
  ];

  /* ============================================================
   *  キャラ：ポーズ（いちばん手前に描く）
   * ============================================================ */
  L.parts.pose = [
    { id: 'none', name: 'なし', render: () => '' },
    { id: 'cheek', name: 'ほおづえ', render: ({ p }) => `
        <path d="M160 260 C170 190 150 150 118 140 L82 166 C104 186 116 220 124 262Z" fill="${p.outfit}" ${ol(p)}/>
        <path d="M70 128 C58 94 80 68 110 70 C142 72 152 100 144 128 C136 152 90 156 70 128Z" fill="${p.skin}" ${ol(p)}/>
        <path d="M88 92 Q102 86 114 96 M84 112 Q98 106 112 116" fill="none" ${ol(p, 5)}/>` },
    { id: 'peace', name: 'ピース', render: ({ p }) => {
      const finger = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${p.dark}" stroke-width="27" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${p.skin}" stroke-width="14" stroke-linecap="round"/>`;
      return `<path d="M-164 270 C-178 200 -172 150 -152 128 L-114 146 C-124 178 -128 220 -124 268Z" fill="${p.outfit}" ${ol(p)}/>
        ${finger(-150, 100, -172, 34)}${finger(-128, 100, -114, 30)}
        <path d="M-168 110 C-172 82 -150 74 -134 80 C-112 80 -104 100 -110 120 C-116 142 -160 144 -168 110Z" fill="${p.skin}" ${ol(p)}/>
        <path d="M-156 100 Q-140 94 -124 102" fill="none" ${ol(p, 4)}/>`;
    } },
  ];

  /* ============================================================
   *  アクセサリー
   *    category : 'head' | 'face' | 'ear' | 'neck'（UIのまとまり）
   *    layer    : 'back'（髪の後ろ）/ 'neck' / 'face' / 'front'（前髪の上）/ 'hand'（いちばん前）
   *    excludes : 同時につけられないアクセのid（片方をONにするともう片方はOFF）
   *    hair     : { only:[...], exclude:[...] } 対応する髪型
   *    pose     : { only:[...], exclude:[...] } 対応するポーズ
   *    requires : { parts名: [id,...] } 例 { mouth:['laugh'] }
   *    offset   : { hair: { 髪型id: [x,y] }, pose: { ポーズid: [x,y] } } 位置補正
   * ============================================================ */
  L.accCategories = { head: '頭', face: '顔', ear: '耳', neck: '首' };
  L.parts.acc = [
    { id: 'catears', name: 'ネコミミ', category: 'head', layer: 'back', excludes: ['beret'], hair: { exclude: ['odango'] }, render: ({ p }) =>
        both(`<path d="M-125 -70 L-118 -215 L-30 -140Z" fill="${p.hair}" ${ol(p)}/><path d="M-108 -100 L-104 -180 L-55 -138Z" fill="${p.cheek}"/>`) },
    { id: 'beret', name: 'ベレー帽', category: 'head', layer: 'front', excludes: ['catears', 'ribbon', 'xpin'], hair: { exclude: ['odango'] }, render: ({ p }) => `
        <g transform="translate(-6 -142) rotate(-10)">
          <path d="M-128 26 C-140 -40 -40 -84 44 -74 C126 -64 158 0 126 30 C66 42 -64 42 -128 26Z" fill="${p.main}" ${ol(p)}/>
          <path d="M-118 22 C-60 34 60 36 116 24" fill="none" stroke="${L.darken(p.main, 0.15)}" stroke-width="10"/>
          <path d="M8 -78 L14 -100" ${ol(p, 8)}/></g>` },
    { id: 'ribbon', name: 'リボン', category: 'head', layer: 'front', excludes: ['beret'], offset: { hair: { odango: [12, 40] } }, render: ({ p }) => `
        <g transform="translate(-96 -112) rotate(-22)">
          <path d="M0 0 C-50 -48 -76 10 -58 26 C-40 42 -15 22 0 0Z" fill="${p.main}" ${ol(p, 6)}/>
          <path d="M0 0 C50 -48 76 10 58 26 C40 42 15 22 0 0Z" fill="${p.main}" ${ol(p, 6)}/>
          <circle cx="0" cy="2" r="13" fill="${L.lighten(p.main, 0.3)}" ${ol(p, 6)}/></g>` },
    { id: 'xpin', name: 'バッテンピン', category: 'head', layer: 'front', excludes: ['beret'], offset: { hair: { mash: [0, 14] } }, render: ({ p }) => `
        <g transform="translate(88 -92) rotate(8)">
          <path d="M-20 -20 L20 20 M20 -20 L-20 20" stroke="${p.dark}" stroke-width="17" stroke-linecap="round"/>
          <path d="M-20 -20 L20 20 M20 -20 L-20 20" stroke="${L.lighten(p.dark, 0.35)}" stroke-width="5" stroke-linecap="round"/></g>` },
    { id: 'starpin', name: '星ピン', category: 'head', layer: 'front', render: ({ p }) => `<path d="${L.star(-90, -96, 24, 11, 5, -80)}" fill="${p.accent}" ${ol(p, 5)}/>` },
    { id: 'glasses', name: 'メガネ', category: 'face', layer: 'front', excludes: ['vr'], render: ({ p }) => `
        <g fill="#ffffff" fill-opacity=".18" ${ol(p, 7)}>
          <rect x="-104" y="-6" width="94" height="64" rx="26"/><rect x="10" y="-6" width="94" height="64" rx="26"/></g>
        <path d="M-10 22 Q0 14 10 22 M-104 18 L-120 14 M104 18 L120 14" fill="none" ${ol(p, 7)}/>` },
    { id: 'vr', name: 'VRゴーグル', category: 'face', layer: 'front', excludes: ['glasses'], render: ({ p }) => `
        <path d="M-112 20 L-128 24 M112 20 L128 24" ${ol(p, 12)}/>
        <rect x="-112" y="-14" width="224" height="84" rx="34" fill="${p.dark}" ${ol(p)}/>
        <rect x="-98" y="-2" width="196" height="60" rx="26" fill="${L.lighten(p.dark, 0.18)}"/>
        <path d="M-80 10 Q-40 -2 0 8" fill="none" stroke="${p.accent}" stroke-width="7" stroke-linecap="round" opacity=".9"/>` },
    { id: 'blush', name: 'ほっぺ', category: 'face', layer: 'face', render: ({ p }) => `
        <ellipse cx="-80" cy="70" rx="24" ry="13" fill="${p.cheek}" opacity=".75"/><ellipse cx="80" cy="70" rx="24" ry="13" fill="${p.cheek}" opacity=".75"/>` },
    { id: 'bandage', name: 'ばんそうこう', category: 'face', layer: 'face', render: ({ p }) => `
        <g transform="translate(-84 72) rotate(-18)"><rect x="-26" y="-10" width="52" height="20" rx="9" fill="#ffd9b8" ${ol(p, 4)}/>
        <rect x="-9" y="-8" width="18" height="16" fill="#f3c19a"/></g>` },
    { id: 'mole', name: 'ほくろ', category: 'face', layer: 'face', render: ({ p }) => `<circle cx="70" cy="58" r="4" fill="${p.dark}"/>` },
    { id: 'fang', name: '八重歯', category: 'face', layer: 'face', requires: { mouth: ['laugh', 'cat'] }, render: ({ p }) => `<path d="M10 69 L22 68 L17 82Z" fill="#fff" ${ol(p, 3)}/>` },
    { id: 'earring', name: 'ピアス', category: 'ear', layer: 'front', hair: { exclude: ['hime'] }, render: ({ p }) => `
        <circle cx="126" cy="56" r="9" fill="none" ${ol(p, 5)}/><circle cx="122" cy="72" r="8" fill="none" ${ol(p, 5)}/>` },
    { id: 'headphones', name: '首ヘッドホン', category: 'neck', layer: 'neck', render: ({ p }) => `
        <path d="M-120 178 Q0 268 120 178" fill="none" stroke="${p.dark}" stroke-width="26" stroke-linecap="round"/>
        <path d="M-120 178 Q0 268 120 178" fill="none" stroke="${p.main}" stroke-width="13" stroke-linecap="round"/>
        <ellipse cx="-128" cy="192" rx="36" ry="42" fill="${p.main}" ${ol(p)}/><ellipse cx="-128" cy="192" rx="17" ry="21" fill="${L.lighten(p.main, 0.5)}"/>
        <ellipse cx="128" cy="192" rx="36" ry="42" fill="${p.main}" ${ol(p)}/><ellipse cx="128" cy="192" rx="18" ry="22" fill="${L.lighten(p.main, 0.5)}"/>
        <path d="M122 180 L138 192 L122 204Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` },
    { id: 'choker', name: 'チョーカー', category: 'neck', layer: 'neck', render: ({ p }) => `
        <path d="M-31 134 Q0 146 31 134 L31 150 Q0 162 -31 150Z" fill="${p.dark}"/>
        <path d="${L.heart(0, 166, 9)}" fill="${p.main}" ${ol(p, 3)}/>` },
  ];

  /* アクセが今の設定で使えるか → { ok, reason } */
  L.accCompat = (a, st) => {
    const P = st.parts;
    const t = L.t || ((x, v) => { for (const k in v || {}) x = x.split(`{${k}}`).join(v[k]); return x; });
    const nm = (cat, id) => { const it = L.find(cat, id); return L.nameOf ? L.nameOf(cat, it) : (it || {}).name || id; };
    for (const [key, label] of [['hair', '髪型'], ['pose', 'ポーズ']]) {
      const rule = a[key];
      if (!rule) continue;
      if (rule.exclude && rule.exclude.includes(P[key])) return { ok: false, reason: t('{label}「{name}」とは合わないよ', { label: t(label), name: nm(key, P[key]) }) };
      if (rule.only && !rule.only.includes(P[key])) return { ok: false, reason: t('{label}が「{names}」のときだけ使えるよ', { label: t(label), names: rule.only.map((i) => nm(key, i)).join(' / ') }) };
    }
    if (a.requires) {
      for (const [cat, ids] of Object.entries(a.requires)) {
        if (!ids.includes(P[cat])) return { ok: false, reason: t('「{names}」のときだけ使えるよ', { names: ids.map((i) => nm(cat, i)).join(' / ') }) };
      }
    }
    return { ok: true };
  };
  L.accOffset = (a, st) => {
    if (!a.offset) return null;
    const o = (a.offset.hair && a.offset.hair[st.parts.hair]) || (a.offset.pose && a.offset.pose[st.parts.pose]);
    return o || null;
  };

  /* ============================================================
   *  相棒（グローバル座標、キャラの左側。中心 ≈ 300,400）
   * ============================================================ */
  L.parts.sidekick = [
    { id: 'robot', name: 'AIロボ', render: ({ p }) => `
      <path d="M300 248 L290 192" ${ol(p, 8)}/><circle cx="288" cy="180" r="20" fill="${p.main}" ${ol(p)}/>
      <path d="M205 620 C195 480 238 432 300 430 C362 432 405 480 395 620Z" fill="#fff" ${ol(p)}/>
      <text x="300" y="548" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="56" text-anchor="middle" fill="${p.dark}">AI</text>
      <circle cx="192" cy="335" r="34" fill="${p.main}" ${ol(p)}/><circle cx="408" cy="335" r="34" fill="${p.main}" ${ol(p)}/>
      <rect x="196" y="245" width="208" height="182" rx="80" fill="#fff" ${ol(p)}/>
      <rect x="222" y="270" width="156" height="132" rx="58" fill="#2e2b52"/>
      <path d="M256 345 Q273 318 290 345 M310 345 Q327 318 344 345" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="250" cy="372" rx="13" ry="8" fill="${p.cheek}"/><ellipse cx="350" cy="372" rx="13" ry="8" fill="${p.cheek}"/>` },
    { id: 'cat', name: 'ねこ', render: ({ p }) => `
      <ellipse cx="295" cy="530" rx="95" ry="115" fill="#fff" ${ol(p)}/>
      <path d="M205 300 L212 198 L280 262Z" fill="#fff" ${ol(p)}/><path d="M218 282 L222 222 L262 260Z" fill="${p.cheek}"/>
      <path d="M385 300 L378 198 L310 262Z" fill="#fff" ${ol(p)}/><path d="M372 282 L368 222 L328 260Z" fill="${p.cheek}"/>
      <ellipse cx="295" cy="335" rx="108" ry="88" fill="#fff" ${ol(p)}/>
      <path d="M270 258 L274 285 M295 254 L295 284 M320 258 L316 285" stroke="${p.main}" stroke-width="10" stroke-linecap="round"/>
      <path d="M240 340 Q258 318 276 340 M314 340 Q332 318 350 340" fill="none" ${ol(p, 8)}/>
      <path d="M288 352 L302 352 L295 361Z" fill="${p.cheek}" ${ol(p, 3)}/>
      <path d="M279 370 Q287 380 295 370 Q303 380 311 370" fill="none" ${ol(p, 5)}/>
      <path d="M190 348 L228 352 M192 370 L228 364 M400 348 L362 352 M398 370 L362 364" ${ol(p, 4)}/>
      <ellipse cx="238" cy="372" rx="14" ry="8" fill="${p.cheek}"/><ellipse cx="352" cy="372" rx="14" ry="8" fill="${p.cheek}"/>` },
    { id: 'ghost', name: 'おばけ', render: ({ p }) => `
      <path d="M200 600 L200 360 C200 270 250 230 300 230 C350 230 400 270 400 360 L400 600 L367 570 L334 600 L300 570 L266 600 L233 570Z" fill="#fff" ${ol(p)}/>
      <ellipse cx="262" cy="340" rx="13" ry="18" fill="${p.dark}"/><ellipse cx="338" cy="340" rx="13" ry="18" fill="${p.dark}"/>
      <circle cx="258" cy="333" r="5" fill="#fff"/><circle cx="334" cy="333" r="5" fill="#fff"/>
      <path d="M282 375 Q300 392 318 375" fill="none" ${ol(p, 6)}/>
      <ellipse cx="235" cy="372" rx="14" ry="8" fill="${p.cheek}"/><ellipse cx="365" cy="372" rx="14" ry="8" fill="${p.cheek}"/>` },
    { id: 'none', name: 'なし', render: () => '' },
  ];

  /* ============================================================
   *  持ち物（キャラのローカル座標、胸の前）
   * ============================================================ */
  L.parts.prop = [
    { id: 'laptop', name: 'ノートPC', render: ({ p }) => `
      <rect x="-150" y="172" width="300" height="175" rx="18" fill="#a9adc2" ${ol(p)}/>
      <rect x="-136" y="186" width="272" height="10" rx="5" fill="#fff" opacity=".35"/>
      <g fill="#fff" opacity=".92"><ellipse cx="0" cy="248" rx="25" ry="21"/><ellipse cx="-11" cy="214" rx="8" ry="21"/><ellipse cx="11" cy="214" rx="8" ry="21"/></g>
      <circle cx="-8" cy="246" r="3" fill="#a9adc2"/><circle cx="8" cy="246" r="3" fill="#a9adc2"/>` },
    { id: 'tablet', name: 'タブレット', render: ({ p }) => `
      <rect x="-120" y="168" width="240" height="190" rx="22" fill="${p.dark}" ${ol(p)}/>
      <rect x="-104" y="184" width="208" height="160" rx="12" fill="${L.lighten(p.accent, 0.4)}"/>
      <path d="M-70 300 C-40 230 0 300 30 240 C50 205 70 230 80 215" fill="none" stroke="${p.main}" stroke-width="9" stroke-linecap="round"/>
      <g transform="translate(70 215) rotate(35)"><rect x="-8" y="-70" width="16" height="80" rx="4" fill="#fff" ${ol(p, 5)}/><path d="M-8 10 L0 26 L8 10Z" fill="${p.dark}"/></g>` },
    { id: 'gamepad', name: 'ゲームパッド', render: ({ p }) => `
      <path d="M-130 200 C-160 200 -175 310 -122 312 C-92 312 -82 282 -52 282 L52 282 C82 282 92 312 122 312 C175 310 160 200 130 200Z" fill="${p.main}" ${ol(p)}/>
      <path d="M-92 230 L-92 270 M-112 250 L-72 250" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
      <circle cx="80" cy="234" r="10" fill="#fff"/><circle cx="104" cy="256" r="10" fill="#fff"/><circle cx="56" cy="256" r="10" fill="#fff"/><circle cx="80" cy="278" r="10" fill="#fff"/>` },
    { id: 'mug', name: 'マグカップ', render: ({ p }) => `
      <path d="M60 150 Q50 130 62 115 M90 150 Q80 125 94 108" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>
      <path d="M150 190 C190 190 190 250 150 250" fill="none" ${ol(p, 14)}/><path d="M150 190 C190 190 190 250 150 250" fill="none" stroke="#fff" stroke-width="5"/>
      <rect x="40" y="165" width="115" height="130" rx="16" fill="#fff" ${ol(p)}/>
      <path d="${L.heart(97, 225, 22)}" fill="${p.main}"/>` },
    { id: 'none', name: 'なし', render: () => '' },
  ];

  /* ============================================================
   *  文字の下地（グローバル座標）
   * ============================================================ */
  L.parts.plate = [
    { id: 'cloud', name: 'くも', render: () => `
      <path d="M140 800 C100 760 130 700 190 705 C200 650 270 630 320 655 C360 610 440 605 480 640 C530 600 610 610 640 650 C700 625 780 650 790 705 C860 700 890 770 850 810 C880 850 830 885 780 875 L220 875 C160 885 110 850 140 800Z" fill="#fff"/>` },
    { id: 'band', name: 'リボン帯', render: ({ p }) => `
      <path d="M60 640 L940 640 L900 755 L940 870 L60 870 L100 755Z" fill="${p.main}"/>
      <path d="M110 655 L890 655 L890 855 L110 855Z" fill="#fff"/>` },
    { id: 'round', name: '角丸', render: ({ p }) => `
      <rect x="120" y="630" width="760" height="240" rx="60" fill="#fff" stroke="${L.lighten(p.main, 0.3)}" stroke-width="8"/>` },
    { id: 'none', name: 'なし', render: () => '' },
  ];

  /* ============================================================
   *  AIの使用用途アイコン（中心(0,0)、半径26の円に収まる白い線画）
   * ============================================================ */
  const W = 'stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  L.aiUses = [
    { id: 'image', name: '画像生成', en: 'Image', icon: `<rect x="-14" y="-11" width="28" height="22" rx="4" ${W}/><path d="M-10 8 L-3 -1 L3 5 L6 2 L11 8Z" fill="#fff"/><circle cx="6" cy="-5" r="3" fill="#fff"/>` },
    { id: 'illust', name: 'イラスト補助', en: 'Illust', icon: `<g transform="rotate(40)"><rect x="-4.5" y="-15" width="9" height="21" rx="2" fill="#fff"/><path d="M-4.5 8 L0 15 L4.5 8Z" fill="#fff"/></g>` },
    { id: 'text', name: '文章', en: 'Text', icon: `<path d="M-11 -8 H11 M-11 0 H11 M-11 8 H4" ${W}/>` },
    { id: 'code', name: 'コード', en: 'Code', icon: `<path d="M-6 -9 L-14 0 L-6 9 M6 -9 L14 0 L6 9 M3 -11 L-3 11" ${W}/>` },
    { id: 'music', name: '音楽', en: 'Music', icon: `<ellipse cx="-4" cy="8" rx="5.5" ry="4.5" fill="#fff"/><path d="M1.5 8 V-12 L11 -8" ${W}/>` },
    { id: 'voice', name: '音声', en: 'Voice', icon: `<rect x="-5" y="-14" width="10" height="17" rx="5" fill="#fff"/><path d="M-10 -1 Q-10 10 0 10 Q10 10 10 -1 M0 10 V14" ${W}/>` },
    { id: 'model3d', name: '3D', en: '3D', icon: `<path d="M0 -13 L12 -6 L12 7 L0 14 L-12 7 L-12 -6Z M-12 -6 L0 1 L12 -6 M0 1 V14" ${W}/>` },
    { id: 'video', name: '動画', en: 'Video', icon: `<rect x="-14" y="-10" width="28" height="20" rx="4" ${W}/><path d="M-4 -6 L7 0 L-4 6Z" fill="#fff"/>` },
  ];

  /* ============================================================
   *  AI使用表記の定型文
   * ============================================================ */
  L.aiLabels = [
    { id: 'cocreate', name: 'AIとの共同制作', ja: { accent: 'AI', line1: 'といっしょに', line2: '制作しています' }, en: { accent: 'AI', line1: ' × Human', line2: 'Co-Created' } },
    { id: 'assist', name: 'AIによる制作支援', ja: { accent: 'AI', line1: 'の制作支援を', line2: '受けています' }, en: { accent: 'AI', line1: '-Assisted', line2: 'Creation' } },
    { id: 'contains', name: 'AI生成素材を含む', ja: { accent: 'AI', line1: '生成素材を', line2: '含みます' }, en: { accent: 'AI', line1: '-Generated', line2: 'Assets Included' } },
    { id: 'mostly', name: '主にAIで生成', ja: { accent: 'AI', line1: 'で主に', line2: '生成しています' }, en: { accent: 'AI', line1: '-Generated', line2: '(Mostly)' } },
    { id: 'custom', name: '自由入力' },
  ];

  /* ============================================================
   *  下のマーク（中心 500,895）
   * ============================================================ */
  const dashes = (p) => `<path d="M404 884 L440 893 M404 914 L440 905 M596 884 L560 893 M596 914 L560 905" stroke="${p.main}" stroke-width="7" stroke-linecap="round"/>`;
  const gearpen = (p) => dashes(p) + `
      <path d="${L.gear(500, 898, 38, 29, 8)}" fill="${p.main}" stroke="${p.main}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="500" cy="898" r="16" fill="#fff"/>
      <g transform="translate(508 890) rotate(45)"><rect x="-9" y="-36" width="18" height="50" rx="3" fill="#fff" ${ol(p, 4)}/><path d="M-9 14 L0 30 L9 14Z" fill="#fff" ${ol(p, 4)}/></g>`;
  L.parts.badge = [
    { id: 'gearpen', name: '歯車+ペン', render: ({ p }) => gearpen(p) },
    { id: 'usage', name: 'AI用途アイコン', render: ({ p, st }) => {
      const list = L.aiUses.filter((x) => st.aiUse[x.id]);
      if (!list.length) return gearpen(p);
      const n = list.length, gap = n > 1 ? Math.min(64, 340 / (n - 1)) : 0, r = Math.min(26, gap ? gap * 0.44 : 26), x0 = 500 - (gap * (n - 1)) / 2;
      return list.map((it, i) => `<g transform="translate(${(x0 + gap * i).toFixed(1)} 898) scale(${(r / 26).toFixed(3)})">
          <circle r="26" fill="${p.main}" stroke="#fff" stroke-width="4"/>${it.icon}</g>`).join('');
    } },
    { id: 'heart', name: 'ハート', render: ({ p }) => dashes(p) + `<path d="${L.heart(500, 898, 30)}" fill="${p.main}" ${ol(p, 5)}/>` },
    { id: 'star', name: 'スター', render: ({ p }) => dashes(p) + `<path d="${L.star(500, 900, 38, 17)}" fill="${p.main}" ${ol(p, 5)}/>` },
    { id: 'code', name: '</>', render: ({ p }) => dashes(p) + `<path d="M482 880 L462 898 L482 916 M518 880 L538 898 L518 916 M507 874 L493 922" fill="none" stroke="${p.main}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` },
    { id: 'paw', name: '肉球', render: ({ p }) => dashes(p) + `
      <g fill="${p.main}"><ellipse cx="500" cy="910" rx="22" ry="18"/><circle cx="476" cy="884" r="9"/><circle cx="492" cy="872" r="9"/><circle cx="508" cy="872" r="9"/><circle cx="524" cy="884" r="9"/></g>` },
    { id: 'none', name: 'なし', render: () => '' },
  ];

  /* ============================================================
   *  デコ（layer: back=キャラの後ろ / front=文字より前）
   * ============================================================ */
  L.parts.deco = [
    { id: 'sparkle', name: 'キラキラ', layer: 'back', render: () => `<g fill="#fff">
        <path d="${L.sparkle(160, 440, 34)}"/><path d="${L.sparkle(128, 548, 20)}"/>
        <path d="${L.sparkle(845, 430, 34)}"/><path d="${L.sparkle(880, 540, 20)}"/></g>` },
    { id: 'speed', name: '集中線', layer: 'back', render: ({ p }) => {
      let d = '';
      [-165, -140, -115].forEach((deg) => {
        const a = (deg * Math.PI) / 180;
        d += `M${(300 + 135 * Math.cos(a)).toFixed(1)} ${(330 + 135 * Math.sin(a)).toFixed(1)} L${(300 + 180 * Math.cos(a)).toFixed(1)} ${(330 + 180 * Math.sin(a)).toFixed(1)} `;
      });
      return `<path d="${d}" stroke="${p.dark}" stroke-width="15" stroke-linecap="round"/>`;
    } },
    { id: 'hearts', name: 'ハート', layer: 'back', render: ({ p }) => `<g fill="${p.main}" opacity=".85">
        <path d="${L.heart(820, 300, 20)}"/><path d="${L.heart(170, 330, 14)}"/><path d="${L.heart(870, 620, 12)}"/></g>` },
    { id: 'notes', name: '音符', layer: 'back', render: ({ p }) => `<g fill="${p.main}" stroke="${p.main}" stroke-width="7" stroke-linecap="round">
        <ellipse cx="790" cy="300" rx="16" ry="12"/><path d="M804 298 L804 238 L834 248" fill="none"/>
        <ellipse cx="860" cy="380" rx="13" ry="10"/><path d="M872 378 L872 330" fill="none"/></g>` },
    { id: 'wave', name: '下線ウェーブ', layer: 'front', render: ({ p }) => `
        <path d="M300 850 Q350 836 400 850 T500 850 T600 850 T700 850" fill="none" stroke="${p.accent}" stroke-width="10" stroke-linecap="round"/>` },
  ];

  L.find = (cat, id) => L.parts[cat].find((x) => x.id === id) || L.parts[cat][0];
})();
