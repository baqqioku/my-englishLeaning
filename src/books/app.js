(function () {
  'use strict';

  var STORE_KEY = 'opd_flipbook_progress_v1';
  var FALLBACK_BOOKS = [
    { id: 'book1', shortTitle: 'OPD 链文版', title: 'OPD 链文版（中英对照）', pages: 128, pattern: 'pages/book1/{n}.jpg' },
    { id: 'book2', shortTitle: '牛津中对照第三版', title: 'OPD 牛津词典中对照第三版', pages: 316, pattern: 'pages/book2/{n}.jpg' }
  ];
  /* 按 10% 递增/缩小的刻度表（100% ~ 400%），默认 120% */
  var ZOOM_STEP = 0.1, ZOOM_MIN = 1, ZOOM_MAX = 4, DEFAULT_ZOOM = 1.2;
  var ZOOM_STEPS = [];
  for (var zi = ZOOM_MIN; zi <= ZOOM_MAX + 1e-6; zi += ZOOM_STEP)
    ZOOM_STEPS.push(Math.round(zi * 100) / 100);
  /* 100% 基准略小于完整视图，使默认 120% 正好完整展示整页且不被底栏遮挡 */
  var BASE_SCALE = 1 / DEFAULT_ZOOM;
  var ZOOM_SHORTCUT_TIP_KEY = 'flipbook_zoom_shortcut_tip_shown';
  var ZOOM_EMPHASIZE_MS = 5000, ZOOM_TIP_MS = 3000, ZOOM_BUBBLE_HIDE_MS = 3000;

  var books = FALLBACK_BOOKS;
  var store = loadStore();
  var activeId = store.lastBookId || 'book1';
  if (!getBook(activeId)) activeId = books[0].id;
  var spreads = [];
  var spreadIndex = 0;
  var currentPage = 1;
  var zoomFactor = DEFAULT_ZOOM;
  var zoomMode = false;
  var desiredFactor = null;
  var moveByMousePosition = false;
  var sliderDragging = false;
  var bubbleVisible = false;
  var bubbleTimer = null, tipTimer = null, emphasizeTimer = null, syncTimer = null;
  var navSeq = 0;
  var lastWheelAt = 0;
  var lastZoomWheelAt = 0;
  var flipTimer = null;
  var soundOn = store.soundOn !== false;
  var audioCtx = null;
  var soundPlayed = 0;
  var soundEl = new Audio('flipsound.mp3');
  soundEl.preload = 'auto';
  soundEl.volume = 1;
  var pageRatio = 0.75;
  var hoverPage = 0;
  var lastHoverSrc = '';
  var tocPinned = false;
  var tocTimer = null;

  var el = {
    tabs: document.getElementById('tabs'),
    tocBtn: document.getElementById('btn-toc'),
    input: document.getElementById('page-input'),
    thumbProgress: document.getElementById('thumbnail-progress'),
    progressBg: document.getElementById('progress-bg'),
    progressBar: document.getElementById('progress-bar'),
    progressDot: document.getElementById('progress-dot'),
    enterThumb: document.getElementById('enter-thumb'),
    thumbLeft: document.getElementById('thumb-left'),
    thumbRight: document.getElementById('thumb-right'),
    thumbTitle: document.getElementById('thumb-title'),
    outer: document.getElementById('stage-outer'),
    stage: document.getElementById('book-stage'),
    bookSpread: document.getElementById('book-spread'),
    imgLeft: document.getElementById('img-left'),
    imgRight: document.getElementById('img-right'),
    textLeft: document.getElementById('text-left'),
    textRight: document.getElementById('text-right'),
    flipSheet: document.getElementById('flip-sheet'),
    selUnderline: document.getElementById('sel-underline-layer'),
    selCopyBtn: document.getElementById('sel-copy-btn'),
    loading: document.getElementById('loading'),
    hitPrev: document.getElementById('hit-prev'),
    hitNext: document.getElementById('hit-next'),
    shortcutFirst: document.getElementById('shortcut-first'),
    shortcutLast: document.getElementById('shortcut-last'),
    zoomIn: document.getElementById('btn-zoom-in'),
    zbBar: document.getElementById('zoom-control-bar'),
    zbDown: document.getElementById('zb-zoom-down'),
    zbUp: document.getElementById('zb-zoom-up'),
    zbReset: document.getElementById('zb-reset'),
    zbPrev: document.getElementById('zb-prev'),
    zbNext: document.getElementById('zb-next'),
    zbMove: document.getElementById('zb-move-mode'),
    zbClose: document.getElementById('zb-close'),
    zbTrack: document.getElementById('zb-slider-track'),
    zbFill: document.getElementById('zb-slider-fill'),
    zbThumb: document.getElementById('zb-slider-thumb'),
    zbBubble: document.getElementById('zoom-slider-bubble'),
    zbBubbleText: document.getElementById('zoom-slider-bubble-text'),
    zbTip: document.getElementById('zoom-shortcut-tip'),
    soundBtn: document.getElementById('btn-sound'),
    fullscreenBtn: document.getElementById('btn-fullscreen'),
    historyBtn: document.getElementById('btn-history'),
    historyPanel: document.getElementById('history-panel'),
    historyName: document.getElementById('history-book-name'),
    historySummary: document.getElementById('history-summary'),
    historyList: document.getElementById('history-list'),
    clearHistory: document.getElementById('btn-clear-history'),
    tocDrawer: document.getElementById('toc-drawer'),
    tocHotzone: document.getElementById('toc-hotzone'),
    tocClose: document.getElementById('btn-toc-close'),
    tocSub: document.getElementById('toc-sub'),
    tocCount: document.getElementById('toc-count'),
    tocList: document.getElementById('toc-list'),
    tocExpand: document.getElementById('btn-toc-expand'),
    tocCollapse: document.getElementById('btn-toc-collapse'),
    strip: document.getElementById('filmstrip'),
    stripToggle: document.getElementById('btn-toggle-strip'),
    stripScroll: document.getElementById('filmstrip-scroll')
  };

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) { return {}; }
  }
  function saveStore() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }
  function getBook(id) {
    for (var i = 0; i < books.length; i++) if (books[i].id === id) return books[i];
    return null;
  }
  function getBookState(id) {
    if (!store[id]) store[id] = { lastPage: 1, records: [] };
    if (!Array.isArray(store[id].records)) store[id].records = [];
    if (!store[id].lastPage) store[id].lastPage = 1;
    return store[id];
  }
  function pageUrl(book, page) { return book.pattern.replace('{n}', String(page).padStart(3, '0')); }
  function thumbUrl(book, page) { return 'thumbs/' + book.id + '/' + String(page).padStart(3, '0') + '.jpg'; }
  function nowText(ts) {
    var d = new Date(ts), p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
           p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 双页摊开：偶数页在左、奇数页在右，封面单独在右，末页若为偶数单独在左 */
  function buildSpreads(total) {
    var arr = [[null, 1]];
    for (var p = 2; p + 1 <= total; p += 2) arr.push([p, p + 1]);
    if (total % 2 === 0) arr.push([total, null]);
    return arr;
  }
  function spreadOfPage(page) {
    if (page <= 1) return 0;
    return page % 2 === 0 ? page / 2 : (page - 1) / 2;
  }
  function pageOfSpread(idx) {
    var s = spreads[idx] || [];
    return s[1] || s[0] || 1;
  }
  /* 书页相对 .stage-outer 内容原点的偏移（padding + margin），缩放锚点计算用 */
  function stageOrigin() {
    var cs = getComputedStyle(el.outer);
    var ms = getComputedStyle(el.stage);
    return {
      x: (parseFloat(cs.paddingLeft) || 0) + (parseFloat(ms.marginLeft) || 0),
      y: (parseFloat(cs.paddingTop) || 0) + (parseFloat(ms.marginTop) || 0)
    };
  }
  /* 按原书扫描页宽高比精确贴合摊开，两页之间不留空白；居中偏移由 JS 显式计算，缩放时不切换布局模式 */
  function layoutStage() {
    var pair = spreads[spreadIndex] || [];
    var single = pair[0] == null || pair[1] == null;
    var ratio = single ? pageRatio : pageRatio * 2;
    var cs = getComputedStyle(el.outer);
    var padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    var padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    var availW = Math.max(240, el.outer.clientWidth - padX);
    var availH = Math.max(180, el.outer.clientHeight - padY);
    var w = Math.min(availW, availH * ratio) * BASE_SCALE * zoomFactor;
    var h = w / ratio;
    el.stage.style.width = Math.round(w) + 'px';
    el.stage.style.height = Math.round(h) + 'px';
    el.stage.style.marginLeft = Math.max(0, Math.round((availW - w) / 2)) + 'px';
    el.stage.style.marginTop = Math.max(0, Math.round((availH - h) / 2)) + 'px';
    el.bookSpread.classList.toggle('single-left', pair[1] == null);
    el.bookSpread.classList.toggle('single-right', pair[0] == null);
    relayoutTextLayers();
    updateSelectionUnderline();
  }

  /* 选中状态用独立细下划线标示，不叠加任何色块盖住图片文字 */
  var selRaf = 0;
  function updateSelectionUnderline() {
    var layer = el.selUnderline;
    if (!layer) return;
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount || !sel.toString()) { layer.textContent = ''; if (el.selCopyBtn) el.selCopyBtn.hidden = true; return; }
    var range = sel.getRangeAt(0);
    if (!el.bookSpread.contains(range.commonAncestorContainer)) { layer.textContent = ''; if (el.selCopyBtn) el.selCopyBtn.hidden = true; return; }
    var root = el.bookSpread.getBoundingClientRect();
    var rects = range.getClientRects();
    var frag = document.createDocumentFragment();
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (r.width < 2 || r.height < 2) continue;
      var d = document.createElement('div');
      d.className = 'sel-underline';
      d.style.left = (r.left - root.left) + 'px';
      d.style.top = (r.bottom - root.top - 1) + 'px';
      d.style.width = r.width + 'px';
      frag.appendChild(d);
    }
    layer.textContent = '';
    layer.appendChild(frag);
    updateCopyButton(range, rects);
  }

  /* 选中文本按 OCR 行换行整理，避免跨行直接粘连成错误单词 */
  function selectedTextOfLine(line, range) {
    var lr = document.createRange();
    lr.selectNodeContents(line);
    if (range.compareBoundaryPoints(Range.END_TO_START, lr) >= 0 ||
        range.compareBoundaryPoints(Range.START_TO_END, lr) <= 0) return '';
    var r = range.cloneRange();
    if (r.compareBoundaryPoints(Range.START_TO_START, lr) < 0) r.setStart(lr.startContainer, lr.startOffset);
    if (r.compareBoundaryPoints(Range.END_TO_END, lr) > 0) r.setEnd(lr.endContainer, lr.endOffset);
    return (r.toString() || '').replace(/\s+$/, '');
  }
  function buildOcrCopyText() {
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount || !sel.toString().trim()) return '';
    var range = sel.getRangeAt(0);
    if (!el.bookSpread.contains(range.commonAncestorContainer)) return '';
    var lines = el.bookSpread.querySelectorAll('.ocr-line');
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var t = selectedTextOfLine(lines[i], range);
      if (t) out.push(t);
    }
    return out.join('\n');
  }
  function updateCopyButton(range, rects) {
    var btn = el.selCopyBtn;
    if (!btn) return;
    var text = buildOcrCopyText();
    if (!text || !rects || !rects.length) { btn.hidden = true; return; }
    var r = rects[rects.length - 1];
    btn.textContent = '复制';
    btn.hidden = false;
    btn.style.left = Math.max(8, Math.min(window.innerWidth - 76, r.right - 56)) + 'px';
    btn.style.top = Math.max(8, Math.min(window.innerHeight - 72, r.bottom + 8)) + 'px';
  }
  function copyTextToClipboard(text) {
    if (!text) return;
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(fallback);
    } else fallback();
    if (el.selCopyBtn) {
      el.selCopyBtn.textContent = '已复制';
      setTimeout(function () { if (el.selCopyBtn) el.selCopyBtn.hidden = true; }, 900);
    }
  }

  /* 翻页音效：真实纸张翻页音频，失败时回退 Web Audio 合成 */
  function synthFlipFallback() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var dur = 0.42, len = Math.floor(audioCtx.sampleRate * dur);
      var buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var t = i / len;
        var env = Math.sin(Math.PI * t) * (0.75 + 0.25 * Math.sin(2 * Math.PI * 9 * t));
        data[i] = (Math.random() * 2 - 1) * env * 0.9;
      }
      var src = audioCtx.createBufferSource(); src.buffer = buf;
      var filter = audioCtx.createBiquadFilter(); filter.type = 'bandpass';
      filter.frequency.value = 1800; filter.Q.value = 0.5;
      var gain = audioCtx.createGain(); gain.gain.value = 1.2;
      src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
      src.start();
    } catch (e) {}
  }
  function playFlipSound() {
    soundPlayed++;
    if (!soundOn) return;
    try {
      soundEl.pause();
      soundEl.currentTime = 0;
      var p = soundEl.play();
      if (p && typeof p.catch === 'function') p.catch(synthFlipFallback);
    } catch (e) { synthFlipFallback(); }
  }
  function updateSoundBtn() {
    el.soundBtn.setAttribute('aria-label', soundOn ? 'Sound On' : 'Sound Off');
    el.soundBtn.querySelector('img').src = soundOn ? 'bottom-icons/Sound_On.png' : 'bottom-icons/Sound_Off.png';
    el.soundBtn.classList.toggle('active', !soundOn);
  }
  function updateZoomInBtn() {
    el.zoomIn.setAttribute('aria-label', zoomMode ? 'Zoom Out' : 'Zoom In');
    el.zoomIn.setAttribute('title', zoomMode ? '缩小' : '放大 / 缩放工具栏');
    el.zoomIn.querySelector('img').src = zoomMode ? 'bottom-icons/ZoomOut.png' : 'bottom-icons/ZoomIn.png';
  }

  function recordPage(book, page) {
    var st = getBookState(book.id);
    st.lastPage = page;
    var list = st.records, now = Date.now();
    if (list.length && list[0].page === page && now - list[0].at < 30000) list[0].at = now;
    else {
      list.unshift({ page: page, at: now });
      if (list.length > 400) list.length = 400;
    }
    store.lastBookId = book.id;
    saveStore();
    renderTabs();
    if (!el.historyPanel.hidden) renderHistory();
  }

  function renderTabs() {
    el.tabs.innerHTML = '';
    books.forEach(function (book) {
      var st = getBookState(book.id);
      var btn = document.createElement('button');
      btn.className = 'tab' + (book.id === activeId ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.dataset.bookId = book.id;
      var meta = '共 ' + book.pages + ' 页 · ' +
        (st.records.length ? ('上次读到 <strong>第 ' + st.lastPage + ' 页</strong>') : '尚未阅读');
      btn.innerHTML = '<div class="tab-title">' + escapeHtml(book.shortTitle) + '</div><div class="tab-meta">' + meta + '</div>';
      btn.addEventListener('click', function () { switchBook(book.id); });
      el.tabs.appendChild(btn);
    });
  }

  function positionProgressDot() {
    var ratio = spreads.length > 1 ? spreadIndex / (spreads.length - 1) : 0;
    var maxLeft = Math.max(0, el.progressBar.clientWidth - 12);
    el.progressDot.style.left = Math.round(ratio * maxLeft) + 'px';
  }
  function updateToolbar(book, page, idx) {
    var pair = spreads[idx] || [];
    var label = pair[0] != null && pair[1] != null ? (pair[0] + '-' + pair[1]) : String(page);
    el.input.value = label + '/' + book.pages;
    el.input.setAttribute('data-page', String(page));
    positionProgressDot();
    var atFirst = idx <= 0, atLast = idx >= spreads.length - 1;
    el.hitPrev.style.visibility = atFirst ? 'hidden' : '';
    el.hitNext.style.visibility = atLast ? 'hidden' : '';
    el.shortcutFirst.disabled = atFirst;
    el.shortcutLast.disabled = atLast;
    el.zbPrev.disabled = atFirst;
    el.zbNext.disabled = atLast;
  }

  function setSheet(img, book, page) {
    if (page == null) { img.removeAttribute('src'); img.style.visibility = 'hidden'; }
    else { img.src = pageUrl(book, page); img.style.visibility = 'visible'; }
  }

  /* 可选中文字层：按行叠加透明文本，位置与图片像素一一对应；用字号+字距贴合，不用 transform，避免选区高亮扭曲 */
  var ocrCache = Object.create(null);
  function layoutTextLayer(layer) {
    var lines = layer._ocrLines;
    if (!lines || !layer.children.length) return;
    var W = layer.clientWidth, H = layer.clientHeight;
    if (W <= 0 || H <= 0) return;
    Array.prototype.forEach.call(layer.children, function (span, i) {
      var r = lines[i];
      if (!r) return;
      var fs = H * r[3] / 1000;
      var want = W * r[2] / 1000;
      span.style.fontSize = fs.toFixed(2) + 'px';
      span.style.letterSpacing = '0px';
      span.style.width = 'auto';
      var nat = span.scrollWidth;
      if (nat > 0 && want > 0) {
        fs = Math.max(H * 0.004, Math.min(fs * 1.05, fs * want / nat));
        span.style.fontSize = fs.toFixed(2) + 'px';
        span.style.width = 'auto';
        nat = span.scrollWidth;
        var ls = (want - nat) / Math.max(1, r[4].length - 1);
        ls = Math.max(-fs * 0.08, Math.min(fs * 0.15, ls));
        span.style.letterSpacing = ls.toFixed(2) + 'px';
      }
      span.style.width = (r[2] / 10) + '%';
    });
  }
  function relayoutTextLayers() {
    layoutTextLayer(el.textLeft);
    layoutTextLayer(el.textRight);
  }
  function setTextLayer(layer, book, page) {
    var key = book.id + ':' + page;
    layer.dataset.key = key;
    layer._ocrLines = null;
    if (page == null) { layer.textContent = ''; return; }
    var url = 'ocr/' + book.id + '/' + String(page).padStart(3, '0') + '.json';
    var render = function (lines) {
      if (layer.dataset.key !== key) return;
      var frag = document.createDocumentFragment();
      lines.forEach(function (r) {
        var span = document.createElement('span');
        span.className = 'ocr-line';
        span.style.left = (r[0] / 10) + '%';
        span.style.top = (r[1] / 10) + '%';
        span.style.width = (r[2] / 10) + '%';
        span.style.height = (r[3] / 10) + '%';
        span.textContent = r[4];
        frag.appendChild(span);
      });
      layer.textContent = '';
      layer.appendChild(frag);
      layer._ocrLines = lines;
      layoutTextLayer(layer);
    };
    if (ocrCache[url]) { render(ocrCache[url]); return; }
    layer.textContent = '';
    fetch(url).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (lines) { ocrCache[url] = lines; render(lines); })
      .catch(function () {});
  }

  function preload(book, idx) {
    [idx - 1, idx + 1].forEach(function (i) {
      var s = spreads[i];
      if (!s) return;
      [s[0], s[1]].forEach(function (p) {
        if (p != null) { var im = new Image(); im.src = pageUrl(book, p); }
      });
    });
  }

  function goToSpread(idx, direction, options) {
    var book = getBook(activeId);
    var target = Math.max(0, Math.min(spreads.length - 1, Math.round(Number(idx) || 0)));
    var opts = options || {};
    var seq = ++navSeq;
    var oldPair = spreads[spreadIndex] || [];
    var newPair = spreads[target];
    var page = opts.recordPage || pageOfSpread(target);
    var keepRatio = (zoomMode || zoomFactor > DEFAULT_ZOOM + 1e-6) ? {
      x: el.outer.scrollWidth > el.outer.clientWidth ? el.outer.scrollLeft / (el.outer.scrollWidth - el.outer.clientWidth) : 0,
      y: el.outer.scrollHeight > el.outer.clientHeight ? el.outer.scrollTop / (el.outer.scrollHeight - el.outer.clientHeight) : 0
    } : null;

    if (target !== spreadIndex && !opts.noSound) playFlipSound();

    clearTimeout(flipTimer);
    el.flipSheet.className = 'flip-sheet';
    if (direction && target !== spreadIndex) {
      var flipPage = direction === 'next' ? (oldPair[1] || oldPair[0]) : (oldPair[0] || oldPair[1]);
      if (flipPage != null) {
        el.flipSheet.src = pageUrl(book, flipPage);
        void el.flipSheet.offsetWidth;
        el.flipSheet.classList.add(direction === 'next' ? 'next' : 'prev');
        flipTimer = setTimeout(function () {
          el.flipSheet.className = 'flip-sheet';
          el.flipSheet.removeAttribute('src');
        }, 480);
      }
    } else el.flipSheet.removeAttribute('src');

    spreadIndex = target;
    layoutStage();
    currentPage = page;
    if (!opts.silent) recordPage(book, page);
    updateToolbar(book, page, target);
    updateFilmstripActive(page, true);
    highlightToc(page);

    el.loading.hidden = false;
    setTextLayer(el.textLeft, book, newPair[0]);
    setTextLayer(el.textRight, book, newPair[1]);
    var pairs = [[el.imgLeft, newPair[0]], [el.imgRight, newPair[1]]];
    var pending = 0;
    pairs.forEach(function (item) {
      if (item[1] == null) { setSheet(item[0], book, null); return; }
      var url = pageUrl(book, item[1]);
      if (item[0].getAttribute('src') === url && item[0].complete && item[0].naturalWidth) return;
      pending++;
      var im = new Image();
      im.onload = function () {
        if (seq !== navSeq) return;
        var r = im.naturalWidth / im.naturalHeight;
        if (r > 0.4 && r < 1.2 && Math.abs(r - pageRatio) > 0.005) {
          pageRatio = r;
          layoutStage();
        }
        setSheet(item[0], book, item[1]);
        if (--pending <= 0) el.loading.hidden = true;
      };
      im.onerror = function () { if (seq === navSeq && --pending <= 0) el.loading.hidden = true; };
      im.src = url;
    });
    if (pending === 0) el.loading.hidden = true;
    preload(book, target);
    if (keepRatio) {
      el.outer.scrollLeft = keepRatio.x * Math.max(0, el.outer.scrollWidth - el.outer.clientWidth);
      el.outer.scrollTop = keepRatio.y * Math.max(0, el.outer.scrollHeight - el.outer.clientHeight);
    } else if (!opts.keepScroll) {
      el.outer.scrollLeft = 0;
      el.outer.scrollTop = 0;
    }
  }

  function goToPage(page, direction, options) {
    var book = getBook(activeId);
    var targetPage = Math.max(1, Math.min(book.pages, Math.round(Number(page) || 1)));
    var opts = options || {};
    opts.recordPage = targetPage;
    goToSpread(spreadOfPage(targetPage), direction, opts);
  }

  /* 底部缩略图预览（默认收起） */
  function renderFilmstrip(book) {
    el.stripScroll.innerHTML = '';
    var frag = document.createDocumentFragment();
    for (var p = 1; p <= book.pages; p++) {
      var item = document.createElement('div');
      item.className = 'thumb-item';
      item.dataset.page = p;
      var im = document.createElement('img');
      im.src = thumbUrl(book, p);
      im.alt = '第 ' + p + ' 页';
      im.loading = 'lazy';
      var label = document.createElement('div');
      label.className = 'thumb-label';
      label.textContent = p;
      item.appendChild(im);
      item.appendChild(label);
      item.addEventListener('click', (function (page) { return function () { goToPage(page, null); }; })(p));
      frag.appendChild(item);
    }
    el.stripScroll.appendChild(frag);
    updateFilmstripActive(currentPage, true);
  }
  function updateFilmstripActive(page, center) {
    var items = el.stripScroll.children;
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('active', Number(items[i].dataset.page) === page);
    if (center && items.length) {
      var target = items[page - 1];
      if (target) el.stripScroll.scrollLeft = Math.max(0, target.offsetLeft - (el.stripScroll.clientWidth - target.clientWidth) / 2);
    }
  }
  function setStripOpen(open) {
    el.strip.hidden = !open;
    el.stripToggle.classList.toggle('active', open);
    if (open) updateFilmstripActive(currentPage, true);
  }

  /* FlipHTML5 原版进度条：按摊开页定位、悬停双页缩略预览 */
  function spreadIndexFromProgress(clientX) {
    var rect = el.progressBar.getBoundingClientRect();
    var maxLeft = Math.max(1, rect.width - 12);
    var tapLeft = Math.max(0, Math.min(maxLeft, clientX - rect.left));
    return Math.max(0, Math.min(spreads.length - 1, Math.round(tapLeft / maxLeft * (spreads.length - 1))));
  }
  function hideHoverPreview() {
    el.enterThumb.style.display = 'none';
    hoverPage = 0;
  }
  function showHoverPreview(clientX, clientY) {
    var book = getBook(activeId);
    var idx = spreadIndexFromProgress(clientX);
    var pair = spreads[idx] || [];
    hoverPage = pageOfSpread(idx);
    var w, h = 96;
    if (pair[0] != null && pair[1] != null) {
      w = 148;
      el.thumbLeft.style.width = '50%';
      el.thumbRight.style.width = '50%';
      el.thumbLeft.classList.remove('single');
      el.thumbRight.classList.remove('single');
      el.thumbLeft.style.backgroundImage = 'url("' + thumbUrl(book, pair[0]) + '")';
      el.thumbRight.style.backgroundImage = 'url("' + thumbUrl(book, pair[1]) + '")';
      el.thumbTitle.textContent = pair[0] + '-' + pair[1];
    } else {
      w = 74;
      el.thumbLeft.style.width = '100%';
      el.thumbRight.classList.add('single');
      el.thumbLeft.style.backgroundImage = 'url("' + thumbUrl(book, pair[0] || pair[1]) + '")';
      el.thumbTitle.textContent = String(pair[0] || pair[1]);
    }
    el.enterThumb.style.width = w + 'px';
    el.enterThumb.style.height = h + 'px';
    var left = Math.max(8, Math.min(window.innerWidth - w - 8, clientX - w / 2));
    var top = clientY - h - 8;
    if (top < 8) top = clientY + 16;
    el.enterThumb.style.left = left + 'px';
    el.enterThumb.style.top = top + 'px';
    el.enterThumb.style.display = 'block';
  }

  /* 目录 */
  function tocData(book) {
    var cfg = (window.BOOK_TOC || {})[book.id];
    if (!cfg) return null;
    var offset = cfg.offset || 0;
    return {
      note: cfg.note || '',
      chapters: cfg.chapters.map(function (c) {
        return {
          t: c.t, page: c.p + offset, range: c.r || '',
          children: (c.children || []).map(function (ch) {
            return { t: ch.t, page: ch.p + offset, range: ch.r || '' };
          })
        };
      })
    };
  }
  function renderToc(book) {
    var data = tocData(book);
    el.tocSub.textContent = data ? data.note : '暂无目录';
    el.tocList.innerHTML = '';
    if (!data) { el.tocCount.textContent = ''; return; }
    var total = 0;
    data.chapters.forEach(function (ch, idx) {
      total += 1 + ch.children.length;
      var box = document.createElement('div');
      box.className = 'toc-chapter collapsed';
      box.dataset.index = idx;
      box.dataset.start = ch.page;
      var head = document.createElement('div');
      head.className = 'toc-chapter-head';
      head.innerHTML = '<span class="toc-caret">▶</span><span class="toc-chapter-name">' + escapeHtml(ch.t) +
                       '</span><span class="toc-page-range">' + escapeHtml(ch.range || ch.page) + '</span>';
      head.addEventListener('click', function () {
        box.classList.toggle('collapsed'); box.classList.toggle('open');
      });
      var jump = document.createElement('span');
      jump.className = 'toc-item-page';
      jump.textContent = ch.page;
      jump.title = '跳到本章第一页';
      jump.addEventListener('click', function (e) { e.stopPropagation(); goToPage(ch.page, null); });
      head.appendChild(jump);
      box.appendChild(head);

      var children = document.createElement('div');
      children.className = 'toc-children';
      ch.children.forEach(function (item) {
        var row = document.createElement('div');
        row.className = 'toc-item';
        row.dataset.page = item.page;
        row.innerHTML = '<span class="toc-item-name">' + escapeHtml(item.t) + '</span>' +
                        '<span class="toc-item-page">' + escapeHtml(item.range ? item.range : item.page) + '</span>';
        row.addEventListener('click', function () { goToPage(item.page, null); });
        children.appendChild(row);
      });
      box.appendChild(children);
      el.tocList.appendChild(box);
    });
    el.tocCount.textContent = '共 ' + total + ' 条';
    highlightToc(currentPage);
  }
  function highlightToc(page) {
    var boxes = el.tocList.querySelectorAll('.toc-chapter');
    var activeIdx = -1;
    boxes.forEach(function (box, i) {
      var start = Number(box.dataset.start);
      var next = i + 1 < boxes.length ? Number(boxes[i + 1].dataset.start) : Infinity;
      if (page >= start && page < next) activeIdx = i;
      box.querySelectorAll('.toc-item').forEach(function (row) {
        row.classList.toggle('current', Number(row.dataset.page) <= page &&
          (!row.nextElementSibling || Number(row.nextElementSibling.dataset.page) > page));
      });
    });
    if (activeIdx >= 0) {
      boxes.forEach(function (box, i) {
        if (i === activeIdx) { box.classList.remove('collapsed'); box.classList.add('open'); }
      });
    }
  }
  function setTocOpen(open, pinned) {
    if (typeof pinned === 'boolean') tocPinned = pinned;
    el.tocDrawer.hidden = !open;
    el.tocBtn.classList.toggle('active', open);
    if (open) {
      highlightToc(currentPage);
      var current = el.tocList.querySelector('.toc-chapter.open');
      if (current) el.tocList.scrollTop = Math.max(0, current.offsetTop - el.tocList.offsetTop - 20);
    }
  }
  function cancelTocClose() { clearTimeout(tocTimer); }
  function scheduleTocClose() {
    cancelTocClose();
    tocTimer = setTimeout(function () { if (!tocPinned) setTocOpen(false, false); }, 260);
  }

  function renderHistory() {
    var book = getBook(activeId), st = getBookState(book.id);
    el.historyName.textContent = '· ' + book.shortTitle;
    el.historySummary.innerHTML = '累计记录 <strong>' + st.records.length + '</strong> 次，最近读到 <strong>第 ' + st.lastPage + ' 页</strong>';
    el.historyList.innerHTML = '';
    if (!st.records.length) {
      el.historyList.innerHTML = '<li class="history-empty">暂无阅读记录，翻页后会自动记录。</li>';
      return;
    }
    st.records.slice(0, 60).forEach(function (r, idx) {
      var li = document.createElement('li');
      li.innerHTML = '<span>第 <span class="history-page" data-page="' + r.page + '">' + r.page + '</span> 页' +
                     (idx === 0 ? ' <small>（当前）</small>' : '') + '</span>' +
                     '<span class="history-time">' + nowText(r.at) + '</span>';
      el.historyList.appendChild(li);
    });
    el.historyList.querySelectorAll('.history-page').forEach(function (node) {
      node.addEventListener('click', function () { goToPage(Number(node.dataset.page), null); });
    });
  }

  /* ===== FlipHTML5 原版缩放系统：ZOOM_STEPS + ZoomControlBar + Lens Mode ===== */
  function nearestStep(v) {
    v = parseFloat(v);
    if (isNaN(v)) return ZOOM_STEPS[0];
    v = Math.max(ZOOM_STEPS[0], Math.min(ZOOM_STEPS[ZOOM_STEPS.length - 1], v));
    var best = ZOOM_STEPS[0], diff = Math.abs(v - best);
    for (var i = 1; i < ZOOM_STEPS.length; i++) {
      var d = Math.abs(v - ZOOM_STEPS[i]);
      if (d < diff) { diff = d; best = ZOOM_STEPS[i]; }
    }
    return best;
  }
  function sliderRatioFromFactor(f) {
    var steps = ZOOM_STEPS;
    f = Math.max(steps[0], Math.min(steps[steps.length - 1], f));
    for (var i = 0; i < steps.length - 1; i++) {
      if (f >= steps[i] - 1e-6 && f <= steps[i + 1] + 1e-6)
        return (i + (f - steps[i]) / (steps[i + 1] - steps[i])) / (steps.length - 1);
    }
    return f >= steps[steps.length - 1] ? 1 : 0;
  }
  function factorFromSliderRatio(ratio) {
    ratio = Math.max(0, Math.min(1, ratio));
    var steps = ZOOM_STEPS, v = ratio * (steps.length - 1);
    var i = Math.floor(v), frac = v - i;
    return steps[i] * (1 - frac) + steps[Math.min(steps.length - 1, i + 1)] * frac;
  }
  function formatFactorLabel(f) {
    return Math.round(f * 100) + '%';
  }
  function updateSliderUi(f) {
    if (f == null) f = desiredFactor != null ? desiredFactor : zoomFactor;
    var pct = 100 * sliderRatioFromFactor(f);
    el.zbFill.style.width = pct + '%';
    el.zbThumb.style.left = pct + '%';
    el.zbBubbleText.textContent = formatFactorLabel(f);
    el.zbTrack.setAttribute('aria-valuenow', String(Math.round(f * 100)));
    if (bubbleVisible) positionSliderBubble();
  }
  function positionSliderBubble() {
    var r = el.zbThumb.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var bh = el.zbBubble.offsetHeight || 36;
    var below = r.top - 8 - bh < 8;
    el.zbBubble.classList.toggle('is-below', below);
    el.zbBubble.style.left = cx + 'px';
    el.zbBubble.style.top = (below ? r.bottom + 8 : r.top - 8) + 'px';
  }
  function clearBubbleHideTimer() { clearTimeout(bubbleTimer); bubbleTimer = null; }
  function showSliderBubble(hold) {
    bubbleVisible = true;
    positionSliderBubble();
    el.zbBubble.classList.add('is-visible');
    clearBubbleHideTimer();
    if (!hold && !sliderDragging) bubbleTimer = setTimeout(function () { hideSliderBubble(false); }, ZOOM_BUBBLE_HIDE_MS);
  }
  function hideSliderBubble(force) {
    if (sliderDragging && !force) return;
    clearBubbleHideTimer();
    bubbleVisible = false;
    el.zbBubble.classList.remove('is-visible');
  }
  function pulseSliderBubble() { updateSliderUi(); showSliderBubble(); }
  function emphasizeBar() {
    clearTimeout(emphasizeTimer);
    el.zbBar.classList.add('is-emphasize');
    emphasizeTimer = setTimeout(function () { el.zbBar.classList.remove('is-emphasize'); }, ZOOM_EMPHASIZE_MS);
  }
  function showShortcutTipIfNeeded() {
    var shown = false;
    try { shown = localStorage.getItem(ZOOM_SHORTCUT_TIP_KEY) === '1'; } catch (e) {}
    if (shown) return;
    try { localStorage.setItem(ZOOM_SHORTCUT_TIP_KEY, '1'); } catch (e) {}
    el.zbTip.classList.add('is-visible');
    clearTimeout(tipTimer);
    tipTimer = setTimeout(hideShortcutTip, ZOOM_TIP_MS);
    var dismiss = function () {
      hideShortcutTip();
      document.removeEventListener('mousedown', dismiss);
      document.removeEventListener('wheel', dismiss);
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('pointerdown', dismiss);
    };
    setTimeout(function () {
      document.addEventListener('mousedown', dismiss);
      document.addEventListener('wheel', dismiss);
      document.addEventListener('keydown', dismiss);
      document.addEventListener('pointerdown', dismiss);
    }, 50);
  }
  function hideShortcutTip() {
    clearTimeout(tipTimer);
    tipTimer = null;
    el.zbTip.classList.remove('is-visible');
  }
  function positionZoomBar() {
    el.zbBar.style.left = Math.round((window.innerWidth - (el.zbBar.offsetWidth || 380)) / 2) + 'px';
    el.zbBar.style.top = '5px';
  }
  function setBarVisible(v) {
    zoomMode = !!v;
    el.zbBar.style.display = zoomMode ? 'flex' : 'none';
    document.body.classList.toggle('zoomed', zoomMode || zoomFactor > DEFAULT_ZOOM + 1e-6);
    updateZoomInBtn();
    if (zoomMode) {
      positionZoomBar();
      emphasizeBar();
      showShortcutTipIfNeeded();
      showSliderBubble();
    } else {
      clearTimeout(emphasizeTimer);
      el.zbBar.classList.remove('is-emphasize');
      hideSliderBubble(true);
      hideShortcutTip();
    }
  }
  function setZoomFactor(factor, evt, opts) {
    var o = opts || {};
    var oldW = el.stage.offsetWidth, oldH = el.stage.offsetHeight;
    var oldOrigin = stageOrigin();
    var r = el.outer.getBoundingClientRect();
    var ox = r.width / 2, oy = r.height / 2;
    if (evt && typeof evt.clientX === 'number') { ox = evt.clientX - r.left; oy = evt.clientY - r.top; }
    /* 锚点换算为书页内部坐标，缩放后仍停在同一个屏幕位置，避免页面跳动 */
    var stageX = el.outer.scrollLeft + ox - oldOrigin.x;
    var stageY = el.outer.scrollTop + oy - oldOrigin.y;
    var f = Math.max(ZOOM_STEPS[0], Math.min(ZOOM_STEPS[ZOOM_STEPS.length - 1], Number(factor) || DEFAULT_ZOOM));
    zoomFactor = f;
    desiredFactor = f;
    document.body.classList.toggle('zoomed', zoomMode || f > DEFAULT_ZOOM + 1e-6);
    el.stage.classList.toggle('no-anim', !!o.live);
    layoutStage();
    var newW = el.stage.offsetWidth, newH = el.stage.offsetHeight;
    var newOrigin = stageOrigin();
    if (oldW > 0 && oldH > 0) {
      el.outer.scrollLeft = stageX * (newW / oldW) + newOrigin.x - ox;
      el.outer.scrollTop = stageY * (newH / oldH) + newOrigin.y - oy;
    }
    updateSliderUi(f);
    if (!o.silentBubble) showSliderBubble(!!o.live);
    if (o.live) setTimeout(function () { el.stage.classList.remove('no-anim'); }, 0);
  }
  function currentStepIndex() {
    return ZOOM_STEPS.indexOf(nearestStep(desiredFactor != null ? desiredFactor : zoomFactor));
  }
  function zoomByStep(delta, evt) {
    var idx = Math.max(0, Math.min(ZOOM_STEPS.length - 1, currentStepIndex() + delta));
    setZoomFactor(ZOOM_STEPS[idx], evt);
  }
  function enterZoom(evt) {
    if (!zoomMode) setBarVisible(true);
    var base = Math.max(DEFAULT_ZOOM, zoomFactor);
    setZoomFactor(Math.round((base + ZOOM_STEP) * 100) / 100, evt);
  }
  function exitZoom() {
    setBarVisible(false);
    setZoomFactor(DEFAULT_ZOOM, null, { silentBubble: true });
    hideSliderBubble(true);
  }
  function changeMoveMode() {
    moveByMousePosition = !moveByMousePosition;
    el.zbMove.querySelector('img').src = moveByMousePosition ? 'zoom-icons/moveByDrag.png' : 'zoom-icons/moveByPos.png';
    el.zbMove.setAttribute('aria-label', moveByMousePosition ? 'Exit Lens Mode' : 'Lens Mode');
    el.zbMove.title = moveByMousePosition ? 'Exit Lens Mode' : 'Lens Mode';
    return moveByMousePosition;
  }
  /* FlipHTML5 Lens Mode：鼠标位置按比例平移放大后的视口 */
  function applyMousePositionPan(e) {
    if (!zoomMode || !moveByMousePosition || sliderDragging || zoomFactor <= DEFAULT_ZOOM + 1e-6) return;
    var r = el.outer.getBoundingClientRect();
    var maxL = Math.max(0, el.outer.scrollWidth - el.outer.clientWidth);
    var maxT = Math.max(0, el.outer.scrollHeight - el.outer.clientHeight);
    if (!maxL && !maxT) return;
    var rx = Math.max(0, Math.min(r.width, e.clientX - r.left));
    var ry = Math.max(0, Math.min(r.height, e.clientY - r.top));
    el.outer.scrollLeft = (rx / r.width) * maxL;
    el.outer.scrollTop = (ry / r.height) * maxT;
  }
  function sliderClientX(e) {
    if (e.touches && e.touches[0]) return e.touches[0].clientX;
    if (e.changedTouches && e.changedTouches[0]) return e.changedTouches[0].clientX;
    return e.clientX;
  }
  function sliderRatioFromEvent(e) {
    var r = el.zbTrack.getBoundingClientRect();
    return r.width ? (sliderClientX(e) - r.left) / r.width : 0;
  }
  function bindZoomBarEvents() {
    el.zoomIn.addEventListener('click', function () {
      if (!zoomMode) { enterZoom(); return; }
      if (zoomFactor <= DEFAULT_ZOOM + 1e-6) { exitZoom(); return; }
      zoomByStep(-1);
      if (zoomFactor <= DEFAULT_ZOOM + 1e-6) exitZoom();
    });
    el.zbDown.addEventListener('click', function () {
      if (zoomFactor <= DEFAULT_ZOOM + 1e-6) { exitZoom(); return; }
      zoomByStep(-1);
      if (zoomFactor <= DEFAULT_ZOOM + 1e-6) exitZoom();
    });
    el.zbUp.addEventListener('click', function () { zoomByStep(1); });
    el.zbReset.addEventListener('click', function () { exitZoom(); });
    el.zbClose.addEventListener('click', function () { exitZoom(); });
    el.zbPrev.addEventListener('click', function () { goToSpread(spreadIndex - 1, 'prev'); });
    el.zbNext.addEventListener('click', function () { goToSpread(spreadIndex + 1, 'next'); });
    el.zbMove.addEventListener('click', changeMoveMode);
    el.zbTrack.addEventListener('mouseenter', pulseSliderBubble);
    el.zbTrack.addEventListener('focus', pulseSliderBubble);
    el.zbTrack.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); zoomByStep(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); zoomByStep(-1); }
    });
    var onDragMove = function (e) {
      if (!sliderDragging) return;
      if (e.cancelable) e.preventDefault();
      var f = factorFromSliderRatio(sliderRatioFromEvent(e));
      desiredFactor = f;
      updateSliderUi(f);
      setZoomFactor(f, null, { live: true });
    };
    var onDragEnd = function (e) {
      if (!sliderDragging) return;
      sliderDragging = false;
      ['pointermove', 'mousemove', 'touchmove'].forEach(function (t) { document.removeEventListener(t, onDragMove); });
      ['pointerup', 'mouseup', 'touchend', 'pointercancel', 'touchcancel'].forEach(function (t) { document.removeEventListener(t, onDragEnd); });
      var f = nearestStep(factorFromSliderRatio(sliderRatioFromEvent(e)));
      setZoomFactor(f, null, {});
    };
    var startSliderDrag = function (e) {
      e.preventDefault(); e.stopPropagation();
      sliderDragging = true;
      showSliderBubble(true);
      var f = factorFromSliderRatio(sliderRatioFromEvent(e));
      desiredFactor = f;
      updateSliderUi(f);
      setZoomFactor(f, null, { live: true });
      document.addEventListener('pointermove', onDragMove);
      document.addEventListener('mousemove', onDragMove);
      document.addEventListener('touchmove', onDragMove, { passive: false });
      ['pointerup', 'mouseup', 'touchend', 'pointercancel', 'touchcancel'].forEach(function (t) { document.addEventListener(t, onDragEnd); });
    };
    ['pointerdown', 'mousedown', 'touchstart'].forEach(function (t) { el.zbTrack.addEventListener(t, startSliderDrag); });
    ['mousedown', 'pointerdown', 'touchstart'].forEach(function (t) {
      el.zbBar.addEventListener(t, function (e) { e.stopPropagation(); });
    });
  }

  function switchBook(id) {
    if (id === activeId) return;
    activeId = id;
    store.lastBookId = id;
    saveStore();
    var book = getBook(id);
    spreads = buildSpreads(book.pages);
    el.imgLeft.removeAttribute('src');
    el.imgRight.removeAttribute('src');
    renderTabs();
    renderFilmstrip(book);
    renderToc(book);
    hideHoverPreview();
    spreadIndex = 0;
    currentPage = 1;
    goToPage(getBookState(id).lastPage, null);
    if (!el.historyPanel.hidden) renderHistory();
  }

  function goToFirst() { goToSpread(0, 'prev'); }
  function goToLast() { goToSpread(spreads.length - 1, 'next'); }

  function bindEvents() {
    document.addEventListener('copy', function (e) {
      var text = buildOcrCopyText();
      if (!text || !e.clipboardData) return;
      e.preventDefault();
      e.clipboardData.setData('text/plain', text);
    });
    document.addEventListener('keydown', function (e) {
      if (!(e.ctrlKey || e.metaKey) || (e.key || '').toLowerCase() !== 'c') return;
      var text = buildOcrCopyText();
      if (!text) return;
      e.preventDefault();
      copyTextToClipboard(text);
    }, true);
    if (el.selCopyBtn) {
      el.selCopyBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });
      el.selCopyBtn.addEventListener('click', function () { copyTextToClipboard(buildOcrCopyText()); });
    }
    window.addEventListener('resize', function () { layoutStage(); positionProgressDot(); if (zoomMode) positionZoomBar(); });
    el.hitPrev.addEventListener('click', function () { goToSpread(spreadIndex - 1, 'prev'); });
    el.hitNext.addEventListener('click', function () { goToSpread(spreadIndex + 1, 'next'); });
    el.shortcutFirst.addEventListener('click', goToFirst);
    el.shortcutLast.addEventListener('click', goToLast);
    var commitInput = function () {
      var m = String(el.input.value).trim().match(/^\d+/);
      goToPage(m ? Number(m[0]) : 1, null);
    };
    el.input.addEventListener('change', commitInput);
    el.input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { commitInput(); el.input.blur(); }
    });
    el.fullscreenBtn.addEventListener('click', function () {
      var target = document.documentElement;
      if (!document.fullscreenElement) {
        if (target.requestFullscreen) target.requestFullscreen();
      } else if (document.exitFullscreen) document.exitFullscreen();
    });

    bindZoomBarEvents();
    el.soundBtn.addEventListener('click', function () {
      soundOn = !soundOn; store.soundOn = soundOn; saveStore();
      updateSoundBtn();
      if (soundOn) playFlipSound();
    });
    el.stripToggle.addEventListener('click', function () { setStripOpen(el.strip.hidden); });
    el.historyBtn.addEventListener('click', function () {
      el.historyPanel.hidden = !el.historyPanel.hidden;
      el.historyBtn.classList.toggle('active', !el.historyPanel.hidden);
      if (!el.historyPanel.hidden) renderHistory();
    });
    el.clearHistory.addEventListener('click', function () {
      if (!window.confirm('确定清空《' + getBook(activeId).shortTitle + '》的阅读记录吗？')) return;
      getBookState(activeId).records = [];
      saveStore(); renderTabs(); renderHistory();
    });

    el.tocBtn.addEventListener('click', function () {
      cancelTocClose();
      if (el.tocDrawer.hidden) setTocOpen(true, true);
      else setTocOpen(false, false);
    });
    el.tocClose.addEventListener('click', function () { setTocOpen(false, false); });
    el.tocHotzone.addEventListener('mouseenter', function () { cancelTocClose(); setTocOpen(true, false); });
    el.tocHotzone.addEventListener('mouseleave', scheduleTocClose);
    el.tocDrawer.addEventListener('mouseenter', cancelTocClose);
    el.tocDrawer.addEventListener('mouseleave', scheduleTocClose);
    el.tocExpand.addEventListener('click', function () {
      el.tocList.querySelectorAll('.toc-chapter').forEach(function (b) { b.classList.remove('collapsed'); b.classList.add('open'); });
    });
    el.tocCollapse.addEventListener('click', function () {
      el.tocList.querySelectorAll('.toc-chapter').forEach(function (b) { b.classList.add('collapsed'); b.classList.remove('open'); });
    });

    var progressDragging = false, suppressProgressClick = false;
    el.progressBg.addEventListener('mouseenter', function (e) { showHoverPreview(e.clientX, e.clientY); });
    el.progressBg.addEventListener('mousemove', function (e) { showHoverPreview(e.clientX, e.clientY); });
    el.progressBg.addEventListener('mouseleave', function () { if (!progressDragging) hideHoverPreview(); });
    el.progressDot.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      progressDragging = true;
      showHoverPreview(e.clientX, e.clientY);
      e.preventDefault();
    });
    window.addEventListener('mousemove', function (e) {
      if (progressDragging) {
        showHoverPreview(e.clientX, e.clientY);
        goToSpread(spreadIndexFromProgress(e.clientX), null, { silent: true, noSound: true });
      }
    });
    window.addEventListener('mouseup', function (e) {
      if (!progressDragging) return;
      progressDragging = false;
      suppressProgressClick = true;
      goToSpread(spreadIndexFromProgress(e.clientX), null);
      hideHoverPreview();
      setTimeout(function () { suppressProgressClick = false; }, 0);
    });
    el.progressBg.addEventListener('click', function (e) {
      if (suppressProgressClick) return;
      goToSpread(spreadIndexFromProgress(e.clientX), null);
      hideHoverPreview();
    });

    document.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault(); goToSpread(spreadIndex + 1, 'next');
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault(); goToSpread(spreadIndex - 1, 'prev');
      } else if (e.key === 'Home') {
        e.preventDefault(); goToSpread(0, 'prev');
      } else if (e.key === 'End') {
        e.preventDefault(); goToSpread(spreads.length - 1, 'next');
      } else if (e.key === 'Escape') {
        if (zoomMode) exitZoom();
        else if (!el.tocDrawer.hidden) setTocOpen(false, false);
      }
    });

    el.tocDrawer.addEventListener('wheel', function (e) { e.stopPropagation(); }, { passive: true });
    el.outer.addEventListener('wheel', function (e) {
      if (e.target && e.target.closest && e.target.closest('#toc-drawer')) return;
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        var nowZ = Date.now();
        if (nowZ - lastZoomWheelAt < 120) return;
        lastZoomWheelAt = nowZ;
        if (!zoomMode) setBarVisible(true);
        zoomByStep(e.deltaY < 0 ? 1 : -1, e);
        return;
      }
      if (Math.abs(e.deltaY) < 10) return;
      e.preventDefault();
      var now = Date.now();
      if (now - lastWheelAt < 380) return;
      lastWheelAt = now;
      if (e.deltaY > 0) goToSpread(spreadIndex + 1, 'next');
      else goToSpread(spreadIndex - 1, 'prev');
    }, { passive: false });

    var onDbl = function (e) { if (zoomMode) exitZoom(); else enterZoom(e); };
    el.imgLeft.addEventListener('dblclick', onDbl);
    el.imgRight.addEventListener('dblclick', onDbl);
    el.outer.addEventListener('mousemove', applyMousePositionPan);

    var dragging = false, dragFlip = false, sx = 0, sy = 0, sl = 0, st = 0;
    el.outer.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || moveByMousePosition || sliderDragging) return;
      if (e.target && e.target.closest && e.target.closest('#toc-drawer, .page-hit, .shortcut-corner, .ocr-line, .sel-copy-btn')) return;
      sx = e.clientX; sy = e.clientY;
      sl = el.outer.scrollLeft; st = el.outer.scrollTop;
      if (zoomMode || zoomFactor > DEFAULT_ZOOM + 1e-6) {
        dragging = true;
        el.stage.classList.add('dragging');
      } else {
        dragFlip = true;
        el.bookSpread.classList.add('no-anim');
      }
    });
    window.addEventListener('mousemove', function (e) {
      if (dragging) {
        el.outer.scrollLeft = sl - (e.clientX - sx);
        el.outer.scrollTop = st - (e.clientY - sy);
      } else if (dragFlip) {
        var dx = e.clientX - sx;
        el.bookSpread.style.transform = 'translateX(' + Math.max(-70, Math.min(70, dx * 0.35)) + 'px)';
      }
    });
    window.addEventListener('mouseup', function (e) {
      if (dragFlip) {
        dragFlip = false;
        el.bookSpread.classList.remove('no-anim');
        el.bookSpread.style.transform = '';
        var dx = e.clientX - sx, dy = e.clientY - sy;
        var threshold = Math.max(22, Math.min(48, el.outer.clientWidth / 1600 * 30));
        if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) goToSpread(spreadIndex + 1, 'next');
          else goToSpread(spreadIndex - 1, 'prev');
        }
      }
      dragging = false;
      el.stage.classList.remove('dragging');
    });

    var tx = 0, ty = 0;
    el.outer.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }
    }, { passive: true });
    el.outer.addEventListener('touchend', function (e) {
      if (!e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goToSpread(spreadIndex + 1, 'next');
        else goToSpread(spreadIndex - 1, 'prev');
      }
    }, { passive: true });
  }

  function init(data) {
    if (data && Array.isArray(data.books) && data.books.length) books = data.books;
    var params = new URLSearchParams(window.location.search);
    var embed = params.get('embed') === '1';
    var lockedBook = params.get('book');
    if (embed) document.body.classList.add('embed');
    if (embed && lockedBook && getBook(lockedBook)) activeId = lockedBook;
    if (!getBook(activeId)) activeId = books[0].id;
    spreads = buildSpreads(getBook(activeId).pages);

    document.addEventListener('selectionchange', function () {
      if (selRaf) return;
      selRaf = requestAnimationFrame(function () { selRaf = 0; updateSelectionUnderline(); });
    });

    updateSoundBtn();
    renderTabs();
    setBarVisible(false);
    setZoomFactor(DEFAULT_ZOOM, null, { silentBubble: true });
    renderFilmstrip(getBook(activeId));
    setStripOpen(false);
    renderToc(getBook(activeId));
    bindEvents();
    goToPage(getBookState(activeId).lastPage, null);
    window.__flipbook = {
      getState: function () {
        return {
          activeId: activeId, page: currentPage, spreadIndex: spreadIndex,
          spread: spreads[spreadIndex], spreadCount: spreads.length,
          store: store, books: books, soundOn: soundOn, soundPlayed: soundPlayed,
          zoom: zoomFactor, scale: BASE_SCALE * zoomFactor, zoomFactor: zoomFactor, zoomMode: zoomMode,
          defaultZoom: DEFAULT_ZOOM, stageOrigin: stageOrigin(),
          step: zoomFactor, steps: ZOOM_STEPS.slice(),
          tocOpen: !el.tocDrawer.hidden, lensOn: moveByMousePosition, tocPinned: tocPinned,
          barVisible: getComputedStyle(el.zbBar).display !== 'none',
          bubbleText: el.zbBubbleText.textContent, bubbleVisible: bubbleVisible,
          tipVisible: el.zbTip.classList.contains('is-visible'),
          zoomBarRect: el.zbBar.getBoundingClientRect().toJSON(),
          stripOpen: !el.strip.hidden, thumbCount: el.stripScroll.children.length,
          tocChapters: el.tocList.querySelectorAll('.toc-chapter').length,
          tocItems: el.tocList.querySelectorAll('.toc-item').length,
          leftSrc: el.imgLeft.getAttribute('src'), rightSrc: el.imgRight.getAttribute('src'),
          textLeftLines: el.textLeft.children.length, textRightLines: el.textRight.children.length,
          soundState: { paused: soundEl.paused, currentTime: soundEl.currentTime, duration: soundEl.duration, readyState: soundEl.readyState },
          stripVisible: getComputedStyle(el.strip).display !== 'none',
          toggleVisible: getComputedStyle(el.stripToggle).display !== 'none',
          atFirst: spreadIndex <= 0, atLast: spreadIndex >= spreads.length - 1,
          shortcutFirstDisabled: el.shortcutFirst.disabled, shortcutLastDisabled: el.shortcutLast.disabled,
          pageInputValue: el.input.value,
          zoomInAria: el.zoomIn.getAttribute('aria-label'),
          zoomInSrc: el.zoomIn.querySelector('img').getAttribute('src'),
          navIconsLoaded: Array.from(document.querySelectorAll('.page-hit img, .flip_button_first img, .flip_button_last img, .bottomBar .button img'))
            .every(function (im) { return im.complete && im.naturalWidth > 0; })
        };
      },
      goTo: function (p) { goToPage(p, null); },
      goToFirst: goToFirst,
      goToLast: goToLast,
      goToSpread: goToSpread,
      switchBook: switchBook,
      setZoom: function (f) { setZoomFactor(f, null, {}); },
      setZoomFactor: setZoomFactor,
      enterZoom: enterZoom,
      exitZoom: exitZoom,
      zoomByStep: zoomByStep,
      setBarVisible: setBarVisible,
      setTocOpen: setTocOpen,
      setLens: function (on) { if (moveByMousePosition !== !!on) changeMoveMode(); },
      changeMoveMode: changeMoveMode
    };
  }

  fetch('manifest.json')
    .then(function (r) { if (!r.ok) throw new Error('manifest'); return r.json(); })
    .then(init)
    .catch(function () { init(null); });
})();
