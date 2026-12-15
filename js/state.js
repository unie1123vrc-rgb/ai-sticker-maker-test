/* ============================================================
 *  設定の初期値・旧バージョンからの移行・読込時の検証
 * ============================================================ */
(function () {
  const L = window.LOGO;
  L.SCHEMA = 2;
  L.EXPORT_SIZES = [2048, 1024, 512, 240, 180];

  L.defaultState = () => ({
    schema: L.SCHEMA,
    logo: { theme: 'lavender', colors: { ...L.themes[0].colors } },
    char: {
      mode: 'svg', base: 'fem', palette: 'milktea',
      colors: { ...L.charPalettes[0].colors },
      hairFx: { inner: true, mesh: false },
      x: 0, y: 0, scale: 1,
    },
    parts: { ...L.charPresets[0].parts },
    acc: { headphones: true, blush: true, glasses: true, xpin: true, earring: true },
    sidekick: 'robot', prop: 'laptop', bg: 'hills', frame: 'double', plate: 'cloud', badge: 'gearpen',
    deco: { sparkle: true, speed: true, wave: true },
    aiUse: {},
    text: { preset: 'cocreate', lang: 'ja', accent: 'AI', line1: 'といっしょに', line2: '制作しています', font: 'maru', fontName: '', weight: '900', offsetY: 0 },
    out: { small: 'line1', zip: { 2048: false, 1024: true, 512: true, 240: true, 180: true }, zipSvg: true, zipJson: true },
    images: { char: null, bg: null },
    fontData: null,
  });

  /* ---------- v1（最初の版）→ v2 ---------- */
  function migrateV1(s) {
    const c = s.colors || {};
    const acc = { ...(s.acc || {}) };
    const pose = acc.cheekhand ? 'cheek' : 'none';
    const inner = !!acc.inner;
    delete acc.cheekhand; delete acc.inner;
    return {
      schema: 2,
      logo: { theme: s.theme, colors: { main: c.main, sub: c.sub, accent: c.accent, dark: c.dark, text: c.text, textAccent: c.textAccent } },
      char: {
        mode: s.charType === 'girl' ? 'svg' : s.charType, base: 'fem', palette: 'custom',
        colors: { hair: c.hair, inner: c.main, mesh: '#ffffff', skin: c.skin, outfit: c.outfit, outfit2: c.main, eye: c.eye, cheek: c.cheek },
        hairFx: { inner, mesh: false },
        x: s.charX, y: s.charY, scale: s.charScale,
      },
      parts: { hair: s.hair, eyes: s.eyes, mouth: s.mouth, pose, bangs: 'zigzag', face: 'round', brow: 'none', lash: 'normal', body: 'standard', outfit: 'hoodie' },
      acc, sidekick: s.sidekick, prop: s.prop, bg: s.bg, frame: s.frame, plate: s.plate, badge: s.badge, deco: s.deco,
      text: { ...(s.text || {}), preset: 'custom', lang: 'ja' },
      images: { char: s.charImg, bg: s.bgImg }, fontData: s.fontData,
    };
  }

  /* ---------- 検証用の部品 ---------- */
  const isColor = (v) => typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
  const normColor = (v) => (v.length === 4 ? '#' + v.slice(1).split('').map((x) => x + x).join('') : v).toLowerCase();
  const IMG_RE = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/;
  const FONT_RE = /^data:[a-z0-9.+\/-]*;base64,[A-Za-z0-9+/]+=*$/i;
  const MAX_IMG = 12 * 1024 * 1024, MAX_FONT = 30 * 1024 * 1024;
  const cleanStr = (v, max) => String(v).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, max);
  const ids = (cat) => L.parts[cat].map((x) => x.id);

  /**
   * 何が来ても安全な設定に直して返す
   * @returns { state, warnings: string[] }
   */
  L.sanitize = function (raw) {
    const warn = [];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error(L.t('設定ファイルの形式じゃないみたい'));
    let s = raw;
    const ver = Number(s.schema) || 1;
    if (ver > L.SCHEMA) warn.push(L.t('新しいバージョンの設定だから、一部読めないかも'));
    if (ver < 2) { s = migrateV1(s); warn.push(L.t('旧バージョンの設定を移行したよ')); }

    const d = L.defaultState();
    const bad = new Set();
    const g = (path) => path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), s);
    const take = (path, ok, fix = (v) => v) => {
      const v = g(path);
      if (v === undefined || v === null) return;
      if (ok(v)) { const ks = path.split('.'), last = ks.pop(); ks.reduce((a, k) => a[k], d)[last] = fix(v); }
      else bad.add(path.split('.')[0]);
    };
    const oneOf = (list) => (v) => list.includes(v);
    const num = (min, max) => (v) => typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && !isNaN(v));
    const clamp = (min, max) => (v) => Math.min(max, Math.max(min, Number(v)));
    const bool = (v) => typeof v === 'boolean';

    // ロゴ
    take('logo.theme', oneOf([...L.themes.map((t) => t.id), 'custom']));
    for (const k of Object.keys(d.logo.colors)) take(`logo.colors.${k}`, isColor, normColor);
    // キャラ
    take('char.mode', oneOf(['svg', 'image', 'none']));
    take('char.base', oneOf([...L.charPresets.map((x) => x.id), 'custom']));
    take('char.palette', oneOf([...L.charPalettes.map((x) => x.id), 'custom']));
    for (const k of Object.keys(d.char.colors)) take(`char.colors.${k}`, isColor, normColor);
    take('char.hairFx.inner', bool); take('char.hairFx.mesh', bool);
    take('char.x', num(), clamp(-200, 200)); take('char.y', num(), clamp(-150, 150)); take('char.scale', num(), clamp(0.5, 1.5));
    for (const k of Object.keys(d.parts)) take(`parts.${k}`, oneOf(ids(k)));
    // ON/OFF 系（知らないidは捨てる）
    const flags = (key, list) => {
      const v = s[key];
      if (v == null) return;
      if (typeof v !== 'object' || Array.isArray(v)) { bad.add(key); return; }
      d[key] = {};
      for (const id of list) if (typeof v[id] === 'boolean') d[key][id] = v[id];
    };
    flags('acc', ids('acc')); flags('deco', ids('deco')); flags('aiUse', L.aiUses.map((x) => x.id));
    for (const k of ['sidekick', 'prop', 'bg', 'frame', 'plate', 'badge']) take(k, oneOf(ids(k)));
    // 文字
    take('text.preset', oneOf(L.aiLabels.map((x) => x.id)));
    take('text.lang', oneOf(['ja', 'en']));
    for (const k of ['accent', 'line1', 'line2']) take(`text.${k}`, (v) => typeof v === 'string', (v) => cleanStr(v, 40));
    take('text.font', oneOf(['maru', 'gothic', 'mincho', 'named', 'custom']));
    take('text.fontName', (v) => typeof v === 'string', (v) => cleanStr(v, 60).replace(/['"<>;{}\\()]/g, ''));
    take('text.weight', oneOf(['500', '700', '900']));
    take('text.offsetY', num(), clamp(-40, 40));
    // 出力
    take('out.small', oneOf(['same', 'line1', 'none']));
    for (const sz of L.EXPORT_SIZES) take(`out.zip.${sz}`, bool);
    take('out.zipSvg', bool); take('out.zipJson', bool);
    // 画像・フォント
    for (const k of ['char', 'bg']) take(`images.${k}`, (v) => typeof v === 'string' && v.length < MAX_IMG && IMG_RE.test(v));
    take('fontData', (v) => typeof v === 'string' && v.length < MAX_FONT && FONT_RE.test(v));

    if (d.fontData == null && d.text.font === 'custom') d.text.font = 'maru';
    if (bad.size) warn.push(L.t('読めない値があったから初期値にしたよ（{x}）', { x: [...bad].join(', ') }));
    return { state: d, warnings: warn };
  };

  /* ============================================================
   *  ZIP（無圧縮）を作る：files = [{ name, data: Uint8Array }]
   * ============================================================ */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  L.makeZip = function (files) {
    const enc = new TextEncoder(), parts = [], central = [];
    const now = new Date();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true);
      h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true); c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true);
      c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, name.length, true);
      c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), name);
      offset += 30 + name.length + size;
    }
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
  };
})();
