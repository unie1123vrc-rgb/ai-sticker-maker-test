/* ============================================================
 *  設定(state) → SVG文字列 に組み立てる
 * ============================================================ */
(function () {
  const L = window.LOGO;

  L.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  L.FONTS = {
    maru: "'Hiragino Maru Gothic ProN','M PLUS Rounded 1c','Zen Maru Gothic','Kosugi Maru','BIZ UDPGothic','Meiryo','Noto Sans CJK JP',sans-serif",
    gothic: "'Hiragino Sans','Noto Sans JP','Yu Gothic UI','Yu Gothic','Meiryo','Noto Sans CJK JP',sans-serif",
    mincho: "'Hiragino Mincho ProN','Noto Serif JP','Yu Mincho','MS PMincho','Noto Serif CJK JP',serif",
    custom: "'LogoUserFont',sans-serif",
  };

  /* 文字幅のざっくり見積もり（全角=1, 半角=0.62） */
  const units = (s) => {
    let u = 0;
    for (const ch of s) { const c = ch.codePointAt(0); u += c >= 0x2e80 ? 1 : c === 32 ? 0.3 : 0.62; }
    return u || 1;
  };

  /* ---------- 画像の参照先 ----------
   * プレビュー用：data URL を blob URL に置き換えて DOM を軽くする
   * 書き出し用  ：data URL のまま（SVG画像の中では blob URL が読めないため） */
  const blobCache = new Map();
  L.blobURL = (dataUrl) => {
    if (!dataUrl) return null;
    if (blobCache.has(dataUrl)) return blobCache.get(dataUrl);
    const [head, b64] = dataUrl.split(',');
    const mime = (head.match(/^data:([^;]+)/) || [])[1] || 'application/octet-stream';
    const bin = atob(b64), arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([arr], { type: mime }));
    blobCache.set(dataUrl, url);
    return url;
  };

  /* キャラの中心位置 */
  L.charCenter = (st) => {
    const sk = st.sidekick !== 'none' && st.char.mode !== 'none';
    return { x: 500 + (sk ? 45 : 0) + Number(st.char.x || 0), y: 400 + Number(st.char.y || 0), s: Number(st.char.scale || 1) };
  };

  /* 今の設定で実際に描くアクセ */
  L.activeAcc = (st) => L.parts.acc.filter((a) => st.acc[a.id] && L.accCompat(a, st).ok);

  function svgChar(ctx) {
    const st = ctx.st, P = st.parts;
    const hair = L.find('hair', P.hair);
    const accs = L.activeAcc(st);
    const layer = (l) => accs.filter((a) => a.layer === l).map((a) => {
      const off = L.accOffset(a, st);
      const s = a.render(ctx);
      return off ? `<g transform="translate(${off[0]} ${off[1]})">${s}</g>` : s;
    }).join('');
    return [
      layer('back'), hair.back(ctx),
      L.find('outfit', P.outfit).render(ctx), layer('neck'),
      L.head(ctx), L.find('eyes', P.eyes).render(ctx), L.find('mouth', P.mouth).render(ctx), layer('face'),
      L.sideHair(ctx, hair.side), L.bangs(ctx), st.char.hairFx.inner ? L.innerStrand(ctx) : '',
      L.find('brow', P.brow).render(ctx),
      layer('front'), L.find('pose', P.pose).render(ctx), layer('hand'),
    ].join('');
  }

  /**
   * @param st 設定
   * @param o  { uid, viewBox, forExport(画像をdata URLで埋め込む/フォント埋め込み), compact: 'same'|'line1'|'none' }
   */
  L.compose = function (st, o = {}) {
    const u = (o.uid || 'm') + '_';
    const c = Object.assign({}, st.logo.colors, st.char.colors);
    const p = Object.assign(c, {
      hairShade: L.darken(st.char.colors.hair, 0.12),
      backHair: st.char.hairFx.inner ? st.char.colors.inner : L.darken(st.char.colors.hair, 0.12),
    });
    const img = {
      char: o.forExport ? st.images.char : L.blobURL(st.images.char),
      bg: o.forExport ? st.images.bg : L.blobURL(st.images.bg),
    };
    const ctx = { p, u, st, P: st.parts, img, w: L.find('body', st.parts.body).w };
    const frame = L.find('frame', st.frame);
    const compact = o.compact || 'same';
    const deco = (layer) => L.parts.deco.filter((d) => st.deco[d.id] && d.layer === layer)
      .filter((d) => !(compact !== 'same' && d.id === 'wave')).map((d) => d.render(ctx)).join('');

    const out = [];
    out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.viewBox || '0 0 1000 1000'}">`);
    out.push(`<defs><clipPath id="${u}clip">${frame.clip(ctx)}</clipPath>`);
    if (st.fontData && o.forExport) out.push(`<style>@font-face{font-family:'LogoUserFont';src:url("${st.fontData}");}</style>`);
    out.push('</defs>');
    out.push(frame.back(ctx));
    out.push(`<g clip-path="url(#${u}clip)">`);

    out.push(L.find('bg', st.bg).render(ctx));
    out.push(deco('back'));

    // 文字なしレイアウトのときはキャラ一式を少し大きく真ん中へ
    out.push(compact === 'none' ? '<g transform="translate(500 520) scale(1.12) translate(-500 -440)">' : '<g>');

    // 相棒（キャラなしのときは中央に大きく）
    const sk = L.find('sidekick', st.sidekick).render(ctx);
    if (st.char.mode === 'none') out.push(`<g transform="translate(500 360) scale(1.15) translate(-300 -400)">${sk}</g>`);
    else out.push(sk);

    if (st.char.mode !== 'none') {
      const cc = L.charCenter(st);
      out.push(`<g transform="translate(${cc.x} ${cc.y}) scale(${cc.s})">`);
      if (st.char.mode === 'svg') out.push(svgChar(ctx));
      else if (st.char.mode === 'image') {
        out.push(img.char
          ? `<image href="${img.char}" x="-260" y="-250" width="520" height="560" preserveAspectRatio="xMidYMid meet"/>`
          : `<rect x="-200" y="-200" width="400" height="400" rx="40" fill="#fff" opacity=".6" stroke="${p.dark}" stroke-dasharray="14 10" stroke-width="5"/><text x="0" y="10" text-anchor="middle" font-size="40" fill="${p.dark}" font-family="sans-serif">${L.esc(L.t('キャラ画像を読み込んでね'))}</text>`);
      }
      out.push(L.find('prop', st.prop).render(ctx));
      out.push('</g>');
    }
    out.push('</g>');

    // 文字エリア
    if (compact !== 'none') {
      out.push(L.find('plate', st.plate).render(ctx));
      const t = st.text;
      const ff = t.font === 'named' && t.fontName ? `'${t.fontName}',sans-serif` : L.FONTS[t.font] || L.FONTS.maru;
      const dy = Number(t.offsetY || 0);
      const attr = (fs, max, base) =>
        `data-fit="${max}" data-base="${base}" x="500" text-anchor="middle" font-family="${L.esc(ff)}" font-weight="${L.esc(t.weight)}" font-size="${fs.toFixed(1)}" fill="${p.text}" stroke="#fff" stroke-width="14" stroke-linejoin="round" paint-order="stroke"`;
      const l1 = (t.accent || '') + (t.line1 || '');
      if (compact === 'line1') {
        if (l1) { const fs = Math.min(150, 760 / units(l1)); out.push(`<text y="${790 + dy}" ${attr(fs, 760, 150)}><tspan fill="${p.textAccent}">${L.esc(t.accent)}</tspan>${L.esc(t.line1)}</text>`); }
      } else {
        if (l1) { const fs = Math.min(100, 720 / units(l1)); out.push(`<text y="${700 + dy}" ${attr(fs, 720, 100)}><tspan fill="${p.textAccent}">${L.esc(t.accent)}</tspan>${L.esc(t.line1)}</text>`); }
        if (t.line2) { const fs = Math.min(112, 640 / units(t.line2)); out.push(`<text y="${808 + dy}" ${attr(fs, 640, 112)}>${L.esc(t.line2)}</text>`); }
      }
      out.push(deco('front'));
      if (compact === 'same') out.push(L.find('badge', st.badge).render(ctx));
    }
    out.push('</g>');
    out.push(frame.front(ctx));
    out.push('</svg>');
    return out.join('');
  };

  /* 実DOM上で文字幅を測って、はみ出さないように／小さすぎないように調整 */
  L.fitText = function (svgEl) {
    svgEl.querySelectorAll('text[data-fit]').forEach((el) => {
      const max = +el.dataset.fit, base = +el.dataset.base;
      let fs = +el.getAttribute('font-size');
      for (let i = 0; i < 3; i++) {
        const w = el.getBBox().width;
        if (!w) break;
        const next = Math.min(base, (fs * max) / w);
        if (Math.abs(next - fs) < 0.5) break;
        fs = next;
        el.setAttribute('font-size', fs.toFixed(1));
      }
    });
  };

  /* 書き出し用：画面外で組み立て → 文字を調整 → 文字列化 */
  L.exportSVG = function (st, compact) {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-10000px;top:0;width:600px;height:600px;';
    host.innerHTML = L.compose(st, { uid: 'x', forExport: true, compact });
    document.body.appendChild(host);
    const svg = host.querySelector('svg');
    L.fitText(svg);
    svg.querySelectorAll('[data-fit]').forEach((el) => { el.removeAttribute('data-fit'); el.removeAttribute('data-base'); });
    const s = new XMLSerializer().serializeToString(svg);
    host.remove();
    return s;
  };
})();
