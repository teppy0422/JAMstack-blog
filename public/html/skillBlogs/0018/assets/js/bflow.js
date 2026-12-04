// 業務フロー図: <script id="bflowData"> のデータ(JSON)から SVG を描く。「図を編集」で 箱・文字・線 を編集して index.html に保存する
// データ: {"v":1,"view":[x,y,w,h],"items":[...]}。items は描く順(後ろほど手前)
//   箱  {"t":"b","x","y","w","h","k":種類,"s":文字,"fs":文字の大きさ,"fill":色}
//   線  {"t":"l","p":[[x,y],...],"k":"d"(灰)|"t"(緑),"a":1(矢印)|0}
//   文字 {"t":"x","x","y","s":文字,"k":種類,"fs":大きさ,"c":色,"an":"middle"|"end"}
// 保存の仕方は 文字を編集(text_edit.js)と同じ: フォルダを選んで index.html の bflowData だけを書き換える。前の版は index_<日時>.html に残る
// 「図を編集」は記事を直接開いた時と、localhost で開いた時だけ出す(本番サイトの iframe の中では出さない)
(function () {
  var wrap = document.getElementById("bfWrap"), dataEl = document.getElementById("bflowData");
  if (!wrap || !dataEl) return;
  var svg = wrap.querySelector("svg.bflow"), fullBtn = document.getElementById("bfFull"), bar = fullBtn.parentNode;
  var NS = "http://www.w3.org/2000/svg";
  var BOX_KINDS = [["ext", "外部システム"], ["file", "データファイル"], ["obj", "対応済み"], ["old", "従来の成果物"], ["manual", "手入力"], ["area", "背景(薄い緑)"], ["grp", "枠だけ"], ["pic", "画像の代わり"]];
  var TEXT_KINDS = [["sm", "小さい文字"], ["lg", "凡例"], ["ttl", "題名"], ["red", "赤字"], ["blue", "青字"], ["tl", "緑字"]];
  var data = JSON.parse(dataEl.textContent);
  var editing = false, sel = [], els = [], editView = null, zoom = 1;
  var undoStack = [], redoStack = [], saved = JSON.stringify(data.items), drag = null, lineMode = null, inputSnap = null;

  function mk(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function r1(v) { return Math.round(v * 10) / 10; }
  function ptsAttr(p) { return p.map(function (q) { return r1(q[0]) + "," + r1(q[1]); }).join(" "); }
  // 色が明るいか(箱の文字を黒/白どちらにするか)
  function light(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return true;
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return 0.299 * r + 0.587 * g + 0.114 * b > 140;
  }

  // ---- 描く ----
  function render() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var defs = mk("defs", {}, svg);
    ["d", "t"].forEach(function (k) {
      var m = mk("marker", { id: "bfArr" + k, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      mk("path", { d: "M0,1 L9,5 L0,9 z", class: "ah " + k }, m);
    });
    var gC = mk("g", {}, svg), gR = mk("g", {}, gC), gL = mk("g", {}, gC), gT = mk("g", {}, gC), gH = mk("g", { class: "bfhandles" }, svg);
    els = [];
    data.items.forEach(function (it, i) {
      var e;
      if (it.t === "b") {
        if (it.k === "pic") {
          e = mk("g", {}, gR);
          mk("rect", { class: "pic", x: it.x, y: it.y, width: it.w, height: it.h, rx: 3 }, e);
          var cols = ["#e53e3e", "#3182ce", "#38a169", "#d69e2e", "#805ad5", "#dd6b20"], n = 0;
          for (var r = 0; r * 16 + 20 <= it.h; r++) for (var c = 0; c * 14 + 18 <= it.w; c++) mk("circle", { cx: it.x + 12 + c * 14, cy: it.y + 14 + r * 16, r: 5, fill: cols[n++ % cols.length] }, e);
        } else {
          e = mk("rect", { class: it.k, x: it.x, y: it.y, width: it.w, height: it.h, rx: it.k === "area" || it.k === "grp" ? 4 : 1.5 }, gR);
          if (it.fill) { e.style.fill = it.fill; if (it.k !== "grp") e.style.stroke = "rgba(0,0,0,.35)"; else e.style.stroke = it.fill; }
        }
        if (it.s) {
          var lines = it.s.split("\n"), size = it.fs || (it.h < 20 ? 11 : 12), lh = size * 1.15, cy = it.y + it.h / 2 - (lines.length - 1) * lh / 2;
          var tc = it.fill ? (light(it.fill) ? "tb" : "tw") : it.k === "ext" ? "tw" : it.k === "pic" ? "tw" : "tb";
          lines.forEach(function (s, j) {
            mk("text", { class: tc + " bfin", x: r1(it.x + it.w / 2), y: r1(cy + j * lh), "font-size": size, "text-anchor": "middle", "dominant-baseline": "central" }, gT).textContent = s;
          });
        }
      } else if (it.t === "l") {
        e = mk("polyline", { class: "ln " + it.k, points: ptsAttr(it.p), "marker-end": it.a ? "url(#bfArr" + it.k + ")" : null }, gL);
        if (editing) { var hit = mk("polyline", { class: "bfhit", points: ptsAttr(it.p) }, gL); hit.dataset.i = i; }
      } else {
        e = mk("text", { class: it.k || "sm", x: it.x, y: it.y, "text-anchor": it.an && it.an !== "start" ? it.an : null }, gT);
        var ls = String(it.s || "").split("\n");
        ls.forEach(function (s, j) {
          if (j === 0) { e.appendChild(document.createTextNode(s)); return; }
          mk("tspan", { x: it.x, dy: "1.2em" }, e).textContent = s;
        });
        if (it.fs) e.style.fontSize = it.fs + "px";
        if (it.c) e.style.fill = it.c;
      }
      e.dataset.i = i;
      els[i] = e;
    });
    if (editing) drawSel(gH);
    if (lineMode && lineMode.pts.length) {
      var pp = lineMode.pts.concat(lineMode.hover ? [lineMode.hover] : []);
      mk("polyline", { class: "ln " + lineMode.k + " bfnew", points: ptsAttr(pp), "marker-end": "url(#bfArr" + lineMode.k + ")" }, gH);
    }
    if (drag && drag.mode === "band" && drag.cur) {
      var b = band();
      mk("rect", { class: "bfband", x: b.x, y: b.y, width: b.w, height: b.h }, gH);
    }
    fitView(gC);
  }
  function fitView(gC) {
    var v = data.view, bb = null;
    try { bb = gC.getBBox(); } catch (e) {}
    if (bb && bb.width > 0) v = [bb.x - 12, bb.y - 12, bb.width + 24, bb.height + 24];
    if (editing) {
      if (!editView) editView = [v[0] - 120, v[1] - 120, v[2] + 240, v[3] + 240];
      // 動かしている間は広げない(図が動いてしまうので)
      if (!drag && bb && bb.width > 0) {
        var x2 = Math.max(editView[0] + editView[2], v[0] + v[2] + 60), y2 = Math.max(editView[1] + editView[3], v[1] + v[3] + 60);
        editView[0] = Math.min(editView[0], v[0] - 60); editView[1] = Math.min(editView[1], v[1] - 60);
        editView[2] = x2 - editView[0]; editView[3] = y2 - editView[1];
      }
      v = editView;
    } else if (bb && bb.width > 0) {
      data.view = v.map(function (n) { return Math.round(n); });
    }
    svg.setAttribute("viewBox", v.map(r1).join(" "));
  }
  // 選んだ物の枠と、つまみ(箱は右下で大きさ、線は点)
  function drawSel(gH) {
    sel.forEach(function (i) {
      var e = els[i];
      if (!e) return;
      var bb = e.getBBox();
      mk("rect", { class: "bfselbox", x: bb.x - 3, y: bb.y - 3, width: bb.width + 6, height: bb.height + 6 }, gH);
    });
    if (sel.length !== 1) return;
    var it = data.items[sel[0]];
    if (it.t === "b") {
      mk("rect", { class: "bfgrip", x: it.x + it.w - 4, y: it.y + it.h - 4, width: 8, height: 8, "data-h": "rs" }, gH);
    } else if (it.t === "l") {
      it.p.forEach(function (q, k) { mk("circle", { class: "bfgrip", cx: q[0], cy: q[1], r: 4.5, "data-h": "v" + k }, gH); });
    }
  }

  // ---- 全画面・拡大 ----
  var zoomOut = btn("−", "縮小", "bfzoom"), zoomIn = btn("+", "拡大", "bfzoom"), editBtn = btn("図を編集", "箱・文字・線を編集して index.html に保存", "bftool");
  function btn(text, title, cls) {
    var b = document.createElement("button");
    b.type = "button"; b.className = cls; b.textContent = text; b.title = title;
    return b;
  }
  bar.insertBefore(zoomOut, fullBtn);
  bar.insertBefore(zoomIn, fullBtn);
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (window.top === window || local) bar.insertBefore(editBtn, fullBtn);
  function setZoom(z) {
    zoom = Math.max(1, Math.min(3, z));
    svg.style.minWidth = wrap.classList.contains("full") ? Math.round(1400 * zoom) + "px" : "";
  }
  function setFull(on) {
    wrap.classList.toggle("full", on);
    document.body.classList.toggle("bffull", on);
    bar.classList.toggle("on", on);
    fullBtn.textContent = on ? "閉じる" : "全画面";
    setZoom(on ? zoom : 1);
  }
  fullBtn.addEventListener("click", function () {
    if (wrap.classList.contains("full")) { if (editing && !stopEdit()) return; setFull(false); } else setFull(true);
  });
  zoomIn.addEventListener("click", function () { if (!wrap.classList.contains("full")) setFull(true); setZoom(zoom + 0.25); });
  zoomOut.addEventListener("click", function () { setZoom(zoom - 0.25); });

  // ---- 編集 ----
  var tools = document.createElement("div");
  tools.className = "bfedit";
  tools.innerHTML =
    '<button type="button" data-a="box">＋箱</button><button type="button" data-a="text">＋文字</button><button type="button" data-a="line">＋線</button>' +
    '<span class="sep"></span><button type="button" data-a="undo" title="元に戻す(Ctrl+Z)">↶</button><button type="button" data-a="redo" title="やり直す(Ctrl+Y)">↷</button>' +
    '<span class="sep"></span><button type="button" data-a="save" class="pri" title="index.html に保存(Ctrl+S)">保存</button><button type="button" data-a="end">編集を終わる</button>' +
    '<small class="bfmsg"></small>';
  var panel = document.createElement("div");
  panel.className = "bfpanel";
  wrap.appendChild(tools);
  wrap.appendChild(panel);
  var msgEl = tools.querySelector(".bfmsg");
  function msg(t, ng) { msgEl.textContent = t; msgEl.classList.toggle("ng", !!ng); }
  var HELP = "押して選ぶ / ドラッグで移動(Shift+押すで複数、空いた所をドラッグで範囲選択)。Alt を押しながらだと細かく動く。Delete で削除、矢印キーで少しずつ移動、Ctrl+D で複製";

  function startEdit() {
    editing = true; sel = []; editView = null; undoStack = []; redoStack = [];
    saved = JSON.stringify(data.items);
    wrap.classList.add("editing");
    editBtn.classList.add("on");
    // サイトの iframe の中なら、目次を隠して記事を画面いっぱいにする(目次ボタンは client.tsx が入れる)
    var nav = document.getElementById("navToggle");
    if (window.top !== window && nav && nav.title === "目次を隠す") nav.click();
    setFull(true);
    render(); showPanel();
    msg("");
  }
  function dirty() { return JSON.stringify(data.items) !== saved; }
  function stopEdit() {
    if (dirty() && !confirm("保存していない変更があります。保存しないで終わりますか？(変更は消えます)")) return false;
    if (dirty()) data = JSON.parse(dataEl.textContent);
    editing = false; sel = []; lineMode = null; drag = null;
    wrap.classList.remove("editing");
    editBtn.classList.remove("on");
    render(); showPanel();
    return true;
  }
  editBtn.addEventListener("click", function () { if (editing) stopEdit(); else startEdit(); });

  function snapshot() { undoStack.push(JSON.stringify(data.items)); if (undoStack.length > 200) undoStack.shift(); redoStack = []; }
  function undo() {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(data.items));
    data.items = JSON.parse(undoStack.pop()); sel = []; render(); showPanel();
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(data.items));
    data.items = JSON.parse(redoStack.pop()); sel = []; render(); showPanel();
  }
  function select(list) { sel = list; render(); showPanel(); }

  // 見えている所の真ん中(新しい物を置く所)
  function viewCenter() {
    var r = wrap.getBoundingClientRect(), x = Math.max(r.left, 0) + Math.min(r.width, innerWidth) / 2, y = Math.max(r.top, 0) + Math.min(r.height, innerHeight) / 2;
    var p = toSvg(x, y);
    return [snap(p.x, false), snap(p.y, false)];
  }
  function add(it) {
    snapshot();
    data.items.push(it);
    select([data.items.length - 1]);
    var ta = panel.querySelector("textarea");
    if (ta) { ta.focus(); ta.select(); }
  }
  function duplicate() {
    if (!sel.length) return;
    snapshot();
    var added = sel.slice().sort(function (a, b) { return a - b; }).map(function (i) {
      var c = JSON.parse(JSON.stringify(data.items[i]));
      moveItem(c, c, 15, 15);
      data.items.push(c);
      return data.items.length - 1;
    });
    select(added);
  }
  function remove() {
    if (!sel.length) return;
    snapshot();
    var del = {};
    sel.forEach(function (i) { del[i] = 1; });
    data.items = data.items.filter(function (_, i) { return !del[i]; });
    select([]);
  }
  function order(front) {
    if (!sel.length) return;
    snapshot();
    var set = {}, picked = [];
    sel.slice().sort(function (a, b) { return a - b; }).forEach(function (i) { set[i] = 1; picked.push(data.items[i]); });
    var rest = data.items.filter(function (_, i) { return !set[i]; });
    data.items = front ? rest.concat(picked) : picked.concat(rest);
    var start = front ? rest.length : 0;
    select(picked.map(function (_, k) { return start + k; }));
  }
  // 箱・文字をそろえる(左/横の中央/右/上/縦の中央/下)
  function align(how) {
    var its = sel.map(function (i) { return data.items[i]; }).filter(function (it) { return it.t !== "l"; });
    if (its.length < 2) return;
    snapshot();
    var bbs = its.map(function (it) { var b = els[data.items.indexOf(it)].getBBox(); return { it: it, x: b.x, y: b.y, w: b.width, h: b.height }; });
    var L = Math.min.apply(null, bbs.map(function (b) { return b.x; })), R = Math.max.apply(null, bbs.map(function (b) { return b.x + b.w; }));
    var T = Math.min.apply(null, bbs.map(function (b) { return b.y; })), B = Math.max.apply(null, bbs.map(function (b) { return b.y + b.h; }));
    bbs.forEach(function (b) {
      var dx = 0, dy = 0;
      if (how === "l") dx = L - b.x; else if (how === "r") dx = R - (b.x + b.w); else if (how === "c") dx = (L + R) / 2 - (b.x + b.w / 2);
      else if (how === "t") dy = T - b.y; else if (how === "b") dy = B - (b.y + b.h); else if (how === "m") dy = (T + B) / 2 - (b.y + b.h / 2);
      moveItem(b.it, b.it, r1(dx), r1(dy));
    });
    render();
  }

  tools.addEventListener("click", function (ev) {
    var a = ev.target.closest("button") && ev.target.closest("button").dataset.a;
    if (!a) return;
    var c = viewCenter();
    if (a === "box") add({ t: "b", x: c[0] - 50, y: c[1] - 8, w: 100, h: 16, k: "manual", s: "新しい箱" });
    else if (a === "text") add({ t: "x", x: c[0] - 20, y: c[1], s: "文字", k: "sm" });
    else if (a === "line") { lineMode = { pts: [], k: "d", a: 1 }; sel = []; render(); showPanel(); msg("線: 点を順に押す(縦・横にそろう。Shift で斜め)。最後はダブルクリックか Enter、やめる時は Esc"); }
    else if (a === "undo") undo();
    else if (a === "redo") redo();
    else if (a === "save") doSave();
    else if (a === "end") stopEdit();
  });

  // ---- 右の欄(選んだ物の設定) ----
  function swatches(kinds, cur, attr) {
    return '<div class="bfkinds">' + kinds.map(function (k) {
      return '<button type="button" ' + attr + '="' + k[0] + '" class="' + (k[0] === cur ? "on" : "") + '" title="' + k[1] + '"><i class="sw ' + k[0] + '"></i>' + k[1] + "</button>";
    }).join("") + "</div>";
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function num(name, label, v) { return '<label>' + label + '<input type="number" step="1" data-f="' + name + '" value="' + r1(v) + '"></label>'; }
  function showPanel() {
    if (!editing || lineMode) { panel.innerHTML = ""; panel.style.display = editing && lineMode ? "" : "none"; if (lineMode) panel.innerHTML = '<b>線を追加中</b><div class="bfrow"><button type="button" data-lk="d" class="' + (lineMode.k === "d" ? "on" : "") + '">灰</button><button type="button" data-lk="t" class="' + (lineMode.k === "t" ? "on" : "") + '">緑</button><label class="ck"><input type="checkbox" data-la ' + (lineMode.a ? "checked" : "") + '>矢印</label></div>'; return; }
    panel.style.display = "";
    if (!sel.length) { panel.innerHTML = '<b>選んでいません</b><p>' + HELP + "</p>"; return; }
    var h = "", common = '<div class="bfrow"><button type="button" data-p="dup">複製</button><button type="button" data-p="front">手前へ</button><button type="button" data-p="back">奥へ</button><button type="button" data-p="del" class="ng">削除</button></div>';
    if (sel.length > 1) {
      h = "<b>" + sel.length + " 個を選択中</b>" + "<p>種類(箱だけ変わる)</p>" + swatches(BOX_KINDS, null, "data-k") +
        '<p>そろえる</p><div class="bfrow"><button type="button" data-al="l">左</button><button type="button" data-al="c">横の中央</button><button type="button" data-al="r">右</button></div>' +
        '<div class="bfrow"><button type="button" data-al="t">上</button><button type="button" data-al="m">縦の中央</button><button type="button" data-al="b">下</button></div>' + common;
      panel.innerHTML = h; return;
    }
    var it = data.items[sel[0]];
    if (it.t === "b") {
      h = "<b>箱</b><label>文字(改行できます)<textarea rows=\"3\" data-f=\"s\">" + esc(it.s || "") + "</textarea></label>" +
        '<div class="bfgrid">' + num("fs", "文字の大きさ", it.fs || (it.h < 20 ? 11 : 12)) + num("x", "左", it.x) + num("y", "上", it.y) + num("w", "幅", it.w) + num("h", "高さ", it.h) + "</div>" +
        "<p>種類</p>" + swatches(BOX_KINDS, it.k, "data-k") +
        '<div class="bfrow"><label class="ck">色を指定<input type="color" data-f="fill" value="' + (it.fill || "#ffffff") + '"></label><button type="button" data-p="nofill">指定を消す</button></div>' + common;
    } else if (it.t === "x") {
      h = "<b>文字</b><label>文字(改行できます)<textarea rows=\"3\" data-f=\"s\">" + esc(it.s || "") + "</textarea></label>" +
        '<div class="bfgrid">' + num("fs", "大きさ(空で種類の大きさ)", it.fs || "") + num("x", "左", it.x) + num("y", "上", it.y) + "</div>" +
        "<p>種類</p>" + swatches(TEXT_KINDS, it.k, "data-tk") +
        '<div class="bfrow"><label class="ck">色を指定<input type="color" data-f="c" value="' + (it.c || "#333333") + '"></label><button type="button" data-p="nocolor">指定を消す</button></div>' + common;
    } else {
      h = '<b>線</b><div class="bfrow"><button type="button" data-lk="d" class="' + (it.k === "d" ? "on" : "") + '">灰</button><button type="button" data-lk="t" class="' + (it.k === "t" ? "on" : "") + '">緑</button><label class="ck"><input type="checkbox" data-la ' + (it.a ? "checked" : "") + ">矢印</label></div>" +
        "<p>点(○)をドラッグで形を変える。線の上をダブルクリックで点を足す、点をダブルクリックで消す</p>" + common;
    }
    panel.innerHTML = h;
  }
  panel.addEventListener("click", function (ev) {
    var b = ev.target.closest("button");
    if (!b) return;
    var it = sel.length === 1 ? data.items[sel[0]] : null;
    if (b.dataset.k) { snapshot(); sel.forEach(function (i) { var x = data.items[i]; if (x.t === "b") { x.k = b.dataset.k; delete x.fill; } }); render(); showPanel(); }
    else if (b.dataset.tk && it) { snapshot(); it.k = b.dataset.tk; render(); showPanel(); }
    else if (b.dataset.lk) { if (lineMode) lineMode.k = b.dataset.lk; else if (it) { snapshot(); it.k = b.dataset.lk; } render(); showPanel(); }
    else if (b.dataset.al) align(b.dataset.al);
    else if (b.dataset.p === "dup") duplicate();
    else if (b.dataset.p === "del") remove();
    else if (b.dataset.p === "front") order(true);
    else if (b.dataset.p === "back") order(false);
    else if (b.dataset.p === "nofill" && it) { snapshot(); delete it.fill; render(); showPanel(); }
    else if (b.dataset.p === "nocolor" && it) { snapshot(); delete it.c; render(); showPanel(); }
  });
  // 入力はその場で図に反映。元に戻すは 1 つの入力欄で 1 回分
  panel.addEventListener("input", function (ev) {
    var t = ev.target, it = sel.length === 1 ? data.items[sel[0]] : null;
    if (t.hasAttribute("data-la")) { if (lineMode) lineMode.a = t.checked ? 1 : 0; else if (it) { snapshot(); it.a = t.checked ? 1 : 0; render(); } return; }
    var f = t.dataset.f;
    if (!f || !it) return;
    if (inputSnap !== t) { snapshot(); inputSnap = t; }
    if (f === "s") it.s = t.value;
    else if (f === "fill" || f === "c") it[f] = t.value;
    else if (t.value === "") delete it[f];
    else if (!isNaN(parseFloat(t.value))) it[f] = Math.max(f === "w" || f === "h" || f === "fs" ? 1 : -9999, parseFloat(t.value));
    render();
  });
  panel.addEventListener("focusout", function () { inputSnap = null; });

  // ---- マウス操作 ----
  function toSvg(cx, cy) {
    var p = svg.createSVGPoint();
    p.x = cx; p.y = cy;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  function snap(v, fine) { return fine ? Math.round(v) : Math.round(v / 5) * 5; }
  function moveItem(it, o, dx, dy) {
    if (it.t === "l") it.p = o.p.map(function (q) { return [r1(q[0] + dx), r1(q[1] + dy)]; });
    else { it.x = r1(o.x + dx); it.y = r1(o.y + dy); }
  }
  function band() {
    var a = drag.start, b = drag.cur;
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
  }
  svg.addEventListener("pointerdown", function (ev) {
    if (!editing || ev.button !== 0) return;
    ev.preventDefault();
    // 右の欄で入力中なら外す(Delete などのキーを図の操作にする)
    if (document.activeElement && panel.contains(document.activeElement)) document.activeElement.blur();
    var p = toSvg(ev.clientX, ev.clientY);
    if (lineMode) {
      var q = [snap(p.x, ev.altKey), snap(p.y, ev.altKey)], last = lineMode.pts[lineMode.pts.length - 1];
      if (last && !ev.shiftKey) { if (Math.abs(q[0] - last[0]) < Math.abs(q[1] - last[1])) q[0] = last[0]; else q[1] = last[1]; }
      if (!last || last[0] !== q[0] || last[1] !== q[1]) lineMode.pts.push(q);
      render();
      return;
    }
    var h = ev.target.getAttribute && ev.target.getAttribute("data-h"), tgt = ev.target.closest("[data-i]");
    if (h && sel.length === 1) {
      drag = { mode: h === "rs" ? "resize" : "vertex", k: h === "rs" ? 0 : +h.slice(1), start: p, before: JSON.stringify(data.items), o: JSON.parse(JSON.stringify(data.items[sel[0]])) };
    } else if (tgt) {
      var i = +tgt.dataset.i;
      if (ev.shiftKey) { sel = sel.indexOf(i) >= 0 ? sel.filter(function (x) { return x !== i; }) : sel.concat([i]); render(); showPanel(); return; }
      if (sel.indexOf(i) < 0) { sel = [i]; render(); showPanel(); }
      drag = { mode: "move", start: p, before: JSON.stringify(data.items), o: sel.map(function (k) { return JSON.parse(JSON.stringify(data.items[k])); }) };
    } else {
      drag = { mode: "band", start: p, add: ev.shiftKey ? sel.slice() : [] };
      if (!ev.shiftKey && sel.length) { sel = []; render(); showPanel(); }
    }
    svg.setPointerCapture(ev.pointerId);
  });
  svg.addEventListener("pointermove", function (ev) {
    if (!editing) return;
    var p = toSvg(ev.clientX, ev.clientY);
    if (lineMode) {
      var last = lineMode.pts[lineMode.pts.length - 1];
      if (!last) return;
      var q = [snap(p.x, ev.altKey), snap(p.y, ev.altKey)];
      if (!ev.shiftKey) { if (Math.abs(q[0] - last[0]) < Math.abs(q[1] - last[1])) q[0] = last[0]; else q[1] = last[1]; }
      lineMode.hover = q;
      render();
      return;
    }
    if (!drag) return;
    var dx = snap(p.x - drag.start.x, ev.altKey), dy = snap(p.y - drag.start.y, ev.altKey);
    if (drag.mode === "move") sel.forEach(function (k, j) { moveItem(data.items[k], drag.o[j], dx, dy); });
    else if (drag.mode === "resize") { var it = data.items[sel[0]]; it.w = Math.max(10, r1(drag.o.w + dx)); it.h = Math.max(8, r1(drag.o.h + dy)); }
    else if (drag.mode === "vertex") { var ln = data.items[sel[0]]; ln.p[drag.k] = [snap(p.x, ev.altKey), snap(p.y, ev.altKey)]; }
    else if (drag.mode === "band") drag.cur = p;
    render();
    if (drag.mode !== "band" && sel.length === 1) syncNums();
  });
  function endDrag() {
    if (!drag) return;
    var d = drag;
    drag = null;
    if (d.mode === "band") {
      if (d.cur) {
        var b = { x: Math.min(d.start.x, d.cur.x), y: Math.min(d.start.y, d.cur.y) };
        b.r = Math.max(d.start.x, d.cur.x); b.b = Math.max(d.start.y, d.cur.y);
        var hit = d.add.slice();
        els.forEach(function (e, i) {
          var bb = e.getBBox(), it = data.items[i];
          // 背景・枠は まるごと囲んだ時だけ選ぶ(中の物を選びたい時に邪魔なので)
          var inside = bb.x >= b.x && bb.y >= b.y && bb.x + bb.width <= b.r && bb.y + bb.height <= b.b;
          var cross = bb.x <= b.r && bb.x + bb.width >= b.x && bb.y <= b.b && bb.y + bb.height >= b.y;
          if ((it.t === "b" && (it.k === "area" || it.k === "grp") ? inside : cross) && hit.indexOf(i) < 0) hit.push(i);
        });
        sel = hit;
      }
      render(); showPanel();
      return;
    }
    if (JSON.stringify(data.items) !== d.before) { undoStack.push(d.before); redoStack = []; }
    render(); showPanel();
  }
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);
  // 値の欄を、動かした位置・大きさに合わせる
  function syncNums() {
    var it = data.items[sel[0]];
    ["x", "y", "w", "h"].forEach(function (f) { var e = panel.querySelector('[data-f="' + f + '"]'); if (e && it[f] !== undefined) e.value = r1(it[f]); });
  }
  svg.addEventListener("dblclick", function (ev) {
    if (!editing) return;
    if (lineMode) { finishLine(); return; }
    var p = toSvg(ev.clientX, ev.clientY), h = ev.target.getAttribute && ev.target.getAttribute("data-h");
    var it = sel.length === 1 ? data.items[sel[0]] : null;
    if (it && it.t === "l" && h && h[0] === "v") {
      if (it.p.length > 2) { snapshot(); it.p.splice(+h.slice(1), 1); render(); }
      return;
    }
    if (it && it.t === "l") {
      // 一番近い区間に点を足す
      var best = 0, bd = Infinity;
      for (var k = 0; k < it.p.length - 1; k++) { var d = segDist(p, it.p[k], it.p[k + 1]); if (d < bd) { bd = d; best = k; } }
      snapshot(); it.p.splice(best + 1, 0, [snap(p.x), snap(p.y)]); render();
      return;
    }
    var ta = panel.querySelector("textarea");
    if (ta) { ta.focus(); ta.select(); }
  });
  function segDist(p, a, b) {
    var vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy, t = l ? Math.max(0, Math.min(1, ((p.x - a[0]) * vx + (p.y - a[1]) * vy) / l)) : 0;
    return Math.hypot(p.x - a[0] - t * vx, p.y - a[1] - t * vy);
  }
  function finishLine() {
    var pts = lineMode.pts, k = lineMode.k, a = lineMode.a;
    lineMode = null;
    if (pts.length >= 2) { snapshot(); data.items.push({ t: "l", p: pts, k: k, a: a }); sel = [data.items.length - 1]; msg(""); }
    else msg("線は 2 点以上を押してください");
    render(); showPanel();
  }

  // ---- キー ----
  document.addEventListener("keydown", function (ev) {
    if (!editing) { if (ev.key === "Escape" && wrap.classList.contains("full")) setFull(false); return; }
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName) || ev.target.isContentEditable;
    var mod = ev.ctrlKey || ev.metaKey;
    if (mod && ev.key.toLowerCase() === "s") { ev.preventDefault(); doSave(); return; }
    if (typing) return;
    if (lineMode) {
      if (ev.key === "Enter") { ev.preventDefault(); finishLine(); }
      else if (ev.key === "Escape") { lineMode = null; msg(""); render(); showPanel(); }
      return;
    }
    if (mod && ev.key.toLowerCase() === "z") { ev.preventDefault(); if (ev.shiftKey) redo(); else undo(); return; }
    if (mod && ev.key.toLowerCase() === "y") { ev.preventDefault(); redo(); return; }
    if (mod && ev.key.toLowerCase() === "d") { ev.preventDefault(); duplicate(); return; }
    if (mod && ev.key.toLowerCase() === "a") { ev.preventDefault(); select(data.items.map(function (_, i) { return i; })); return; }
    if (ev.key === "Delete" || ev.key === "Backspace") { if (sel.length) { ev.preventDefault(); remove(); } return; }
    if (ev.key === "Escape") { if (sel.length) select([]); return; }
    var dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (dir && sel.length) {
      ev.preventDefault();
      var s = ev.shiftKey ? 10 : 1;
      snapshot();
      sel.forEach(function (i) { var it = data.items[i]; moveItem(it, JSON.parse(JSON.stringify(it)), dir[0] * s, dir[1] * s); });
      render(); if (sel.length === 1) syncNums();
    }
  });

  // ---- 保存(index.html の <script id="bflowData"> だけを書き換える) ----
  function toJson() {
    var body = data.items.map(function (it) { return JSON.stringify(it); }).join(",\n");
    return ('{"v":1,"view":' + JSON.stringify(data.view) + ',"items":[\n' + body + "\n]}").replace(/<\//g, "<\\/");
  }
  async function save() {
    var f = window.sjpDeckFile;
    if (!f) throw new Error("保存の仕組み(text_edit.js)が読み込まれていません");
    render();
    var fh = await f.getDir(), file = await fh.getFile(), src = await file.text();
    var re = /(<script id="bflowData" type="application\/json">)([\s\S]*?)(<\/script>)/;
    if (!re.test(src)) throw new Error("index.html に図のデータ(bflowData)が見つかりません");
    var json = toJson();
    var out = src.replace(re, function (m, a, b, c) { return a + "\n" + json + "\n    " + c; });
    var bk = await f.writeIndex(fh, file, src, out);
    dataEl.textContent = json;
    saved = JSON.stringify(data.items);
    msg("保存しました(前の版: " + bk + ")");
  }
  function doSave() {
    if (!dirty()) { msg("変更はありません"); return; }
    msg("保存中…");
    save().catch(function (e) { msg(e.name === "AbortError" ? "フォルダを選ばなかったので、保存しませんでした" : "保存できませんでした: " + e.message, true); });
  }
  addEventListener("beforeunload", function (ev) { if (editing && dirty()) { ev.preventDefault(); ev.returnValue = ""; } });

  render();
  showPanel();
})();
