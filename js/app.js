/* ============================================================
 *  画面の操作まわり
 * ============================================================ */
(function () {
  const L = window.LOGO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEY = 'logoGen.state';
  const OLD_KEY = 'logoGen.state.v1';

  /* ---------- パス指定で値を読み書き ---------- */
  const getPath = (o, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const setPath = (o, path, v) => { const ks = path.split('.'); const last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = v; };
  /* サムネ用の軽いコピー（2階層だけ複製。画像の文字列は共有） */
  const clone2 = (s) => { const c = { ...s }; for (const k in c) if (c[k] && typeof c[k] === 'object') c[k] = Array.isArray(c[k]) ? [...c[k]] : { ...c[k] }; c.char.colors = { ...s.char.colors }; c.char.hairFx = { ...s.char.hairFx }; return c; };

  /* ---------- 保存・読込 ---------- */
  function loadLocal() {
    try {
      const raw = localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY);
      return raw ? L.sanitize(JSON.parse(raw)).state : null;
    } catch { return null; }
  }
  let saveTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const warn = $('#save-warn');
      try {
        localStorage.setItem(KEY, JSON.stringify(st));
        warn.classList.add('hidden');
      } catch {
        try { localStorage.setItem(KEY, JSON.stringify({ ...st, images: { char: null, bg: null }, fontData: null })); } catch {}
        warn.textContent = L.t('画像やフォントが大きくて、ブラウザへの自動保存に入りきらなかったよ。画像・フォント以外は保存済み。ぜんぶ残したいときは「設定を保存」でJSONにしてね。');
        warn.classList.remove('hidden');
      }
    }, 300);
  }

  let st = loadLocal();
  if (!st) { st = L.defaultState(); if (L.lang === 'en') { st.text.lang = 'en'; Object.assign(st.text, L.aiLabels[0].en); } }

  /* ---------- メインプレビュー ---------- */
  const preview = $('#preview');
  function render() {
    preview.innerHTML = L.compose(st, { uid: 'main' });
    const svg = preview.querySelector('svg');
    L.fitText(svg);
    if (document.fonts) document.fonts.ready.then(() => L.fitText(svg));
    syncUI();
    save();
    scheduleThumbs();
    scheduleMini();
  }

  /* ---------- サムネ付きピッカー ---------- */
  const cc = () => L.charCenter(st);
  const box = (x, y, sz) => `${(x - sz / 2).toFixed(1)} ${(y - sz / 2).toFixed(1)} ${sz.toFixed(1)} ${sz.toFixed(1)}`;
  const VB = {
    head: () => { const c = cc(); return box(c.x, c.y - 20 * c.s, 470 * c.s); },
    face: () => { const c = cc(); return box(c.x, c.y + 32 * c.s, 250 * c.s); },
    bust: () => { const c = cc(); return box(c.x, c.y + 70 * c.s, 640 * c.s); },
    prop: () => { const c = cc(); return `${c.x - 260} ${c.y + 60} 520 380`; },
    plate: () => '80 560 840 420',
    badge: () => '380 820 240 150',
  };
  const partVB = { hair: 'head', bangs: 'head', face: 'face', brow: 'face', eyes: 'face', lash: 'face', mouth: 'face', body: 'bust', outfit: 'bust', pose: 'bust' };

  const PICKERS = {
    'logo.theme': { items: () => L.themes, names: 'themes', cur: () => st.logo.theme,
      apply: (s, it) => { s.logo.theme = it.id; s.logo.colors = { ...it.colors }; } },
    'char.base': { items: () => L.charPresets, names: 'charPresets', cur: () => st.char.base, vb: 'bust', svgOnly: true,
      apply: (s, it) => { s.char.base = it.id; Object.assign(s.parts, it.parts); } },
    'char.palette': { items: () => L.charPalettes, names: 'charPalettes', cur: () => st.char.palette, vb: 'head', svgOnly: true,
      apply: (s, it) => { s.char.palette = it.id; s.char.colors = { ...it.colors }; } },
  };
  Object.keys(partVB).forEach((k) => {
    PICKERS[`parts.${k}`] = { items: () => L.parts[k], names: k, cur: () => st.parts[k], vb: partVB[k], svgOnly: true,
      apply: (s, it) => { s.parts[k] = it.id; s.char.base = 'custom'; } };
  });
  ['sidekick', 'prop', 'plate', 'badge', 'bg', 'frame'].forEach((k) => {
    PICKERS[k] = { items: () => L.parts[k], names: k, cur: () => st[k], vb: { prop: 'prop', plate: 'plate', badge: 'badge' }[k],
      apply: (s, it) => { s[k] = it.id; } };
  });

  function buildPickers() {
    $$('[data-picker]').forEach((host) => {
      const key = host.dataset.picker, cfg = PICKERS[key];
      host.innerHTML = '';
      cfg.items().forEach((it) => {
        const b = document.createElement('button');
        const nm = L.nameOf(cfg.names, it);
        b.className = 'thumb'; b.type = 'button'; b.dataset.id = it.id; b.title = nm;
        b.innerHTML = `<div class="tsvg"></div><span>${L.esc(nm)}</span>`;
        b.addEventListener('click', () => {
          cfg.apply(st, it);
          if (key === 'bg' && it.id === 'image' && !st.images.bg) $('#in-bg').click();
          render();
        });
        host.appendChild(b);
      });
    });
  }

  /* 画面に見えている（近くまで来ている）ピッカーだけ描く */
  const visibleHosts = new Set();
  let io = null;
  function observeThumbs() {
    if (io) io.disconnect();
    visibleHosts.clear();
    if (!('IntersectionObserver' in window)) { $$('[data-picker]').forEach((h) => visibleHosts.add(h)); return; }
    io = new IntersectionObserver((entries) => {
      let added = false;
      entries.forEach((e) => { if (e.isIntersecting) { visibleHosts.add(e.target); added = true; } else visibleHosts.delete(e.target); });
      if (added) scheduleThumbs();
    }, { rootMargin: '300px 0px' });
    $$('[data-picker]').forEach((h) => io.observe(h));
  }
  let thumbTimer;
  function scheduleThumbs() { clearTimeout(thumbTimer); thumbTimer = setTimeout(drawThumbs, 120); }
  function drawThumbs() {
    visibleHosts.forEach((host) => {
      if (host.offsetParent === null) return; // 閉じている・隠れているところは描かない
      const key = host.dataset.picker, cfg = PICKERS[key], items = cfg.items();
      $$('.thumb', host).forEach((b, i) => {
        const s = clone2(st);
        cfg.apply(s, items[i]);
        if (cfg.svgOnly || ((key === 'prop') && s.char.mode === 'none')) s.char.mode = 'svg';
        if (key === 'prop' || key === 'badge') { s.text.accent = s.text.line1 = s.text.line2 = ''; s.deco.wave = false; }
        if (key === 'prop') s.plate = 'none';
        if (['bust', 'head', 'face'].includes(cfg.vb)) { s.plate = 'none'; s.text.accent = s.text.line1 = s.text.line2 = ''; s.deco.wave = false; }
        if (cfg.vb === 'bust') s.prop = 'none';
        if (cfg.vb === 'face') { s.acc = { ...s.acc, glasses: false, vr: false }; }
        const svg = L.compose(s, { uid: `t${i}_${key.replace('.', '_')}`, viewBox: cfg.vb ? VB[cfg.vb]() : undefined });
        if (b._svg !== svg) { $('.tsvg', b).innerHTML = svg; b._svg = svg; }
      });
    });
  }

  /* ---------- 小さいサイズの見え方 ---------- */
  let miniTimer;
  function scheduleMini() { clearTimeout(miniTimer); miniTimer = setTimeout(drawMini, 450); }
  async function drawMini() {
    for (const sz of [240, 180]) {
      try { const b = await toPNGBlob(sz); const img = $(`#mini-${sz}`); if (img._url) URL.revokeObjectURL(img._url); img._url = URL.createObjectURL(b); img.src = img._url; } catch {}
    }
  }

  /* ---------- アクセサリー（カテゴリ別・互換チェック付き） ---------- */
  function buildAcc() {
    const host = $('#acc-groups');
    host.innerHTML = '';
    for (const [cat, label] of Object.entries(L.accCategories)) {
      const list = L.parts.acc.filter((a) => (a.category || 'face') === cat);
      if (!list.length) continue;
      const h = document.createElement('h3'); h.textContent = L.t(label); host.appendChild(h);
      const wrap = document.createElement('div'); wrap.className = 'chips'; host.appendChild(wrap);
      list.forEach((a) => {
        const b = document.createElement('button');
        b.className = 'chip'; b.type = 'button'; b.dataset.acc = a.id; b.textContent = L.nameOf('acc', a);
        b.addEventListener('click', () => toggleAcc(a));
        wrap.appendChild(b);
      });
    }
  }
  function toggleAcc(a) {
    if (st.acc[a.id]) { st.acc[a.id] = false; render(); return; }
    const c = L.accCompat(a, st);
    if (!c.ok) { toast(`${L.nameOf('acc', a)}: ${c.reason}`); return; }
    const off = [];
    L.parts.acc.forEach((b) => {
      if (b.id !== a.id && st.acc[b.id] && ((a.excludes || []).includes(b.id) || (b.excludes || []).includes(a.id))) { st.acc[b.id] = false; off.push(L.nameOf('acc', b)); }
    });
    st.acc[a.id] = true;
    if (off.length) toast(L.t('{a}と同時につけられないから「{list}」をはずしたよ', { a: L.nameOf('acc', a), list: off.join(' / ') }));
    render();
  }

  /* ---------- ON/OFFチップ ---------- */
  function buildFlags() {
    const sources = { deco: () => L.parts.deco, aiUse: () => L.aiUses };
    const nameCat = { deco: 'deco', aiUse: 'aiUses' };
    $$('[data-flags]').forEach((host) => {
      const key = host.dataset.flags;
      host.innerHTML = '';
      sources[key]().forEach((it) => {
        const b = document.createElement('button');
        b.className = 'chip'; b.type = 'button'; b.dataset.id = it.id; b.textContent = L.nameOf(nameCat[key], it);
        b.addEventListener('click', () => {
          st[key][it.id] = !st[key][it.id];
          if (key === 'aiUse' && st.aiUse[it.id] && st.badge !== 'usage') { st.badge = 'usage'; toast(L.t('下のマークを「AI用途アイコン」にしたよ')); }
          render();
        });
        host.appendChild(b);
      });
    });
    const zs = $('#zip-sizes');
    zs.innerHTML = '';
    L.EXPORT_SIZES.forEach((sz) => {
      const b = document.createElement('button');
      b.className = 'chip'; b.type = 'button'; b.dataset.flag = `out.zip.${sz}`; b.textContent = `${sz}`;
      zs.appendChild(b);
    });
    $$('[data-flag]').forEach((b) => b._bound || (b._bound = true, b.addEventListener('click', () => { setPath(st, b.dataset.flag, !getPath(st, b.dataset.flag)); render(); })));
  }

  /* ---------- 色ピッカー ---------- */
  function buildColors() {
    $$('[data-colors]').forEach((host) => {
      const scope = host.dataset.colors;
      const labels = scope === 'logo' ? L.logoColorKeys : L.charColorKeys;
      host.innerHTML = '';
      for (const [k, label] of Object.entries(labels)) {
        const lab = document.createElement('label');
        lab.innerHTML = `<input type="color" data-color="${scope}.colors.${k}"><span>${L.esc(L.t(label))}</span>`;
        $('input', lab).addEventListener('input', (e) => {
          setPath(st, `${scope}.colors.${k}`, e.target.value);
          if (scope === 'logo') st.logo.theme = 'custom'; else st.char.palette = 'custom';
          render();
        });
        host.appendChild(lab);
      }
    });
  }

  /* ---------- AI使用表記 ---------- */
  function buildLabels() {
    const sel = $('#sel-label');
    sel.innerHTML = L.aiLabels.map((x) => `<option value="${x.id}">${L.esc(L.nameOf('aiLabels', x))}</option>`).join('');
    if (!sel._bound) { sel._bound = true; sel.addEventListener('change', () => { st.text.preset = sel.value; applyLabel(); render(); }); }
  }
  function applyLabel() {
    const lb = L.aiLabels.find((x) => x.id === st.text.preset);
    if (!lb || !lb[st.text.lang]) return;
    Object.assign(st.text, lb[st.text.lang]);
  }

  /* ---------- UIを状態に合わせる ---------- */
  function syncUI() {
    $$('[data-picker]').forEach((host) => {
      const cur = PICKERS[host.dataset.picker].cur();
      $$('.thumb', host).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === cur)));
    });
    $$('[data-flags]').forEach((host) => {
      const key = host.dataset.flags;
      $$('.chip', host).forEach((b) => b.setAttribute('aria-pressed', String(!!st[key][b.dataset.id])));
    });
    $$('[data-flag]').forEach((b) => b.setAttribute('aria-pressed', String(!!getPath(st, b.dataset.flag))));
    $$('[data-acc]').forEach((b) => {
      const a = L.find('acc', b.dataset.acc), c = L.accCompat(a, st);
      b.setAttribute('aria-pressed', String(!!st.acc[a.id]));
      b.classList.toggle('na', !c.ok);
      b.title = c.ok ? '' : c.reason;
    });
    $$('[data-seg]').forEach((host) => {
      $$('button', host).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.val === getPath(st, host.dataset.seg))));
    });
    $$('[data-color]').forEach((el) => { if (document.activeElement !== el) el.value = getPath(st, el.dataset.color); });
    $$('[data-bind]').forEach((el) => { if (document.activeElement !== el) el.value = getPath(st, el.dataset.bind) ?? ''; });
    $('#sel-label').value = st.text.preset;
    $$('#ui-lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === L.lang)));
    $('#svg-parts').classList.toggle('hidden', st.char.mode !== 'svg');
    $('#image-parts').classList.toggle('hidden', st.char.mode !== 'image');
    $('#pos-parts').classList.toggle('hidden', st.char.mode === 'none');
    $('#row-fontname').classList.toggle('hidden', st.text.font !== 'named');
    $('#row-fontfile').classList.toggle('hidden', st.text.font !== 'custom');
    document.documentElement.style.setProperty('--main', st.logo.colors.main);
    document.documentElement.style.setProperty('--main-soft', L.lighten(st.logo.colors.main, 0.82));
  }

  /* ---------- 入力の結びつけ ---------- */
  function bindInputs() {
    $$('[data-bind]').forEach((el) => {
      const ev = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(ev, () => {
        const path = el.dataset.bind;
        setPath(st, path, el.hasAttribute('data-num') ? Number(el.value) : el.value);
        if (['text.accent', 'text.line1', 'text.line2'].includes(path)) st.text.preset = 'custom';
        render();
      });
    });
    $$('[data-seg]').forEach((host) => {
      $$('button', host).forEach((b) => b.addEventListener('click', (e) => {
        e.preventDefault();
        setPath(st, host.dataset.seg, b.dataset.val);
        if (host.dataset.seg === 'char.mode' && b.dataset.val === 'image' && !st.images.char) $('#in-char').click();
        if (host.dataset.seg === 'text.lang') applyLabel();
        render();
      }));
    });
    $$('details').forEach((d) => d.addEventListener('toggle', scheduleThumbs));
  }

  /* ---------- ファイル読込 ---------- */
  const readAsDataURL = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  async function readImage(file, max = 1200) {
    const url = await readAsDataURL(file);
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const w = img.naturalWidth || 1000, h = img.naturalHeight || 1000;
    const k = Math.min(1, max / Math.max(w, h));
    const cv = document.createElement('canvas');
    cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/png');
  }
  async function registerFont() {
    if (!st.fontData) return;
    try { const f = new FontFace('LogoUserFont', `url(${st.fontData})`); await f.load(); document.fonts.add(f); }
    catch { toast(L.t('フォントを読み込めなかったよ…')); }
  }
  function bindFiles() {
    $('#in-char').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { st.images.char = await readImage(f); st.char.mode = 'image'; render(); } catch { toast(L.t('画像を読み込めなかったよ…')); }
      e.target.value = '';
    });
    $('#in-bg').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { st.images.bg = await readImage(f, 1600); st.bg = 'image'; render(); } catch { toast(L.t('画像を読み込めなかったよ…')); }
      e.target.value = '';
    });
    $('#in-font').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      st.fontData = await readAsDataURL(f); st.text.font = 'custom';
      await registerFont(); render(); toast(L.t('フォント「{n}」を使ってるよ', { n: f.name }));
    });
    $('#in-load').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const { state, warnings } = L.sanitize(JSON.parse(await f.text()));
        st = state; await registerFont(); render();
        toast([L.t('設定を読み込んだよ'), ...warnings].join(' / '));
      } catch (err) { toast(L.t('設定ファイルが読めなかったよ…（{e}）', { e: err.message })); }
      e.target.value = '';
    });
  }

  /* ---------- 書き出し ---------- */
  const download = (blob, name) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const stamp = () => new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
  const compactFor = (size) => (size <= 240 ? st.out.small : 'same');
  async function toPNGBlob(size) {
    const str = L.exportSVG(st, compactFor(size)).replace('<svg ', `<svg width="${size}" height="${size}" `);
    const url = URL.createObjectURL(new Blob([str], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
      const cv = document.createElement('canvas'); cv.width = cv.height = size;
      const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
      g.drawImage(img, 0, 0, size, size);
      return await new Promise((res) => cv.toBlob(res, 'image/png'));
    } finally { URL.revokeObjectURL(url); }
  }
  const settingsJSON = () => JSON.stringify({ ...st, schema: L.SCHEMA }, null, 2);

  function bindExport() {
    $('#btn-png').addEventListener('click', async () => {
      const size = +$('#sel-size').value;
      try { download(await toPNGBlob(size), `logo_${size}_${stamp()}.png`); toast(L.t('{s}pxのPNGを保存したよ', { s: size })); }
      catch (e) { console.error(e); toast(L.t('PNGにできなかった…SVG保存を試してみて')); }
    });
    $('#btn-svg').addEventListener('click', () => {
      download(new Blob([L.exportSVG(st, 'same')], { type: 'image/svg+xml' }), `logo_${stamp()}.svg`); toast(L.t('SVGを保存したよ'));
    });
    $('#btn-copy').addEventListener('click', async () => {
      try { const b = await toPNGBlob(+$('#sel-size').value); await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); toast(L.t('クリップボードにコピーしたよ')); }
      catch (e) { console.error(e); toast(L.t('このブラウザだとコピーできないみたい…PNG保存を使ってね')); }
    });
    $('#btn-zip').addEventListener('click', async () => {
      const files = [], enc = new TextEncoder();
      try {
        for (const sz of L.EXPORT_SIZES) if (st.out.zip[sz]) files.push({ name: `logo_${sz}.png`, data: new Uint8Array(await (await toPNGBlob(sz)).arrayBuffer()) });
        if (st.out.zipSvg) files.push({ name: 'logo.svg', data: enc.encode(L.exportSVG(st, 'same')) });
        if (st.out.zipJson) files.push({ name: 'logo_settings.json', data: enc.encode(settingsJSON()) });
        if (!files.length) { toast(L.t('入れるものを選んでね')); return; }
        download(L.makeZip(files), `logo_${stamp()}.zip`);
        toast(L.t('{n}ファイルをZIPにしたよ', { n: files.length }));
      } catch (e) { console.error(e); toast(L.t('ZIPにできなかった…')); }
    });
    $('#btn-save').addEventListener('click', () => {
      download(new Blob([settingsJSON()], { type: 'application/json' }), `logo_settings_${stamp()}.json`); toast(L.t('設定を保存したよ'));
    });
    $('#btn-reset').addEventListener('click', () => { st = L.defaultState(); if (L.lang === 'en') { st.text.lang = 'en'; applyLabel(); } render(); toast(L.t('はじめの状態に戻したよ')); });
    $('#btn-random').addEventListener('click', randomize);
  }

  /* ---------- ランダム（互換・排他を考えて選ぶ） ---------- */
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function randomize() {
    const th = pick(L.themes); st.logo.theme = th.id; st.logo.colors = { ...th.colors };
    const pa = pick(L.charPalettes); st.char.palette = pa.id; st.char.colors = { ...pa.colors };
    st.char.hairFx = { inner: Math.random() < 0.5, mesh: Math.random() < 0.3 };
    for (const k of Object.keys(st.parts)) st.parts[k] = pick(L.parts[k]).id;
    st.char.base = 'custom';
    if (st.char.mode === 'none') st.char.mode = 'svg';
    for (const k of ['frame', 'sidekick', 'prop', 'plate']) st[k] = pick(L.parts[k]).id;
    st.bg = pick(L.parts.bg.filter((b) => b.id !== 'image' || st.images.bg)).id;
    st.badge = pick(L.parts.badge.filter((b) => b.id !== 'usage' || Object.values(st.aiUse).some(Boolean))).id;
    // アクセ：シャッフルして、使えるものだけ・排他にぶつからないものだけONに
    st.acc = {};
    const order = [...L.parts.acc].sort(() => Math.random() - 0.5);
    for (const a of order) {
      if (Math.random() > 0.35 || !L.accCompat(a, st).ok) continue;
      const clash = L.parts.acc.some((b) => st.acc[b.id] && ((a.excludes || []).includes(b.id) || (b.excludes || []).includes(a.id)));
      if (!clash) st.acc[a.id] = true;
    }
    st.acc.blush = Math.random() < 0.8;
    L.parts.deco.forEach((d) => (st.deco[d.id] = Math.random() < 0.5));
    render();
  }

  let toastTimer;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.textContent = ''), 4000); }

  /* ---------- 起動 ---------- */
  function buildAll() { L.applyI18n(); buildPickers(); buildAcc(); buildFlags(); buildColors(); buildLabels(); observeThumbs(); }
  $$('#ui-lang [data-lang]').forEach((b) => b.addEventListener('click', () => {
    L.setLang(b.dataset.lang); buildAll(); render();
  }));
  buildAll(); bindInputs(); bindFiles(); bindExport();
  render();
  registerFont().then(() => { if (st.fontData) render(); });

  // 動作確認用（コンソールから触れるように）
  window.__logo = { get state() { return st; }, set state(v) { st = L.sanitize(v).state; render(); }, toPNGBlob, render };
})();
