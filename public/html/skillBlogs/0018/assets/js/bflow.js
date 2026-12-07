// 業務フロー図: <script id="bflowData"> のデータ(JSON)から SVG を描く。「図を編集」で 箱・文字・線 を編集して index.html に保存する
// データ: {"v":1,"view":[x,y,w,h],"items":[...]}。items は描く順(後ろほど手前)
//   箱  {"t":"b","x","y","w","h","k":種類,"s":文字,"fs":文字の大きさ,"fill":色}
//   線  {"t":"l","p":[[x,y],...],"k":"d"(灰)|"t"(緑),"a":1(矢印)|0}
//   文字 {"t":"x","x","y","s":文字,"k":種類,"fs":大きさ,"c":色,"an":"middle"|"end"}
// 保存の仕方は 文字を編集(text_edit.js)と同じ: フォルダを選んで index.html の bflowData だけを書き換える。前の版は index_<日時>.html に残る
// 「図を編集」は localhost(と file://)で開いた時だけ出す。本番(teppy.link)では出さない
// 「印刷・PDF」は誰でも使える: 図だけを印刷用に組んで印刷画面を出す(送り先で「PDF に保存」を選べば PDF になる)
(function () {
  var wrap = document.getElementById("bfWrap"), dataEl = document.getElementById("bflowData");
  if (!wrap || !dataEl) return;
  var svg = wrap.querySelector("svg.bflow"), fullBtn = document.getElementById("bfFull"), bar = fullBtn.parentNode;
  var NS = "http://www.w3.org/2000/svg";
  var BOX_KINDS = [["ext", "外部システム"], ["file", "データファイル"], ["obj", "対応済み"], ["old", "従来の成果物"], ["manual", "手入力"], ["area", "背景(薄い緑)"], ["grp", "枠だけ"], ["pic", "画像の代わり"], ["xls", "エクセルのシート"]];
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
        } else if (it.k === "xls") {
          // エクセルのシート: 白地に灰色の列見出し・行番号と薄いマス目、左上の角にくっついた三角形、左下にシートのタブ
          e = mk("g", {}, gR);
          var x0 = it.x, y0 = it.y, x1 = it.x + it.w, y1 = it.y + it.h;
          var ch = Math.min(6, it.h * 0.22), rw = Math.min(10, it.w * 0.08), tab = it.h >= 34 ? 6 : 0, tri = Math.min(ch * 1.6, rw, 9);
          var bg = mk("rect", { class: "xls", x: x0, y: y0, width: it.w, height: it.h, rx: 1.5 }, e);
          if (it.fill) bg.style.fill = it.fill;
          mk("rect", { class: "xlshd", x: x0, y: y0, width: it.w, height: ch }, e);
          mk("rect", { class: "xlshd", x: x0, y: y0, width: rw, height: it.h - tab }, e);
          var gd = "";
          for (var gy = y0 + ch + 7; gy < y1 - tab - 1; gy += 7) gd += "M" + r1(x0) + "," + r1(gy) + "H" + r1(x1);
          for (var gx = x0 + rw; gx < x1 - 1; gx += 20) gd += "M" + r1(gx) + "," + r1(y0) + "V" + r1(y1 - tab);
          gd += "M" + r1(x0) + "," + r1(y0 + ch) + "H" + r1(x1);
          if (tab) gd += "M" + r1(x0) + "," + r1(y1 - tab) + "H" + r1(x1);
          mk("path", { class: "xlsgrid", d: gd }, e);
          if (tab) mk("rect", { class: "xlstab", x: x0 + rw + 2, y: y1 - tab, width: Math.min(26, it.w * 0.3), height: tab - 1 }, e);
          mk("path", { class: "xlstri", d: "M" + r1(x0) + "," + r1(y0) + "H" + r1(x0 + tri) + "L" + r1(x0) + "," + r1(y0 + tri) + "Z" }, e);
          mk("rect", { class: "xlsline", x: x0, y: y0, width: it.w, height: it.h, rx: 1.5 }, e);
        } else {
          e = mk("rect", { class: it.k, x: it.x, y: it.y, width: it.w, height: it.h, rx: it.k === "area" || it.k === "grp" ? 4 : 1.5 }, gR);
          if (it.fill) { e.style.fill = it.fill; if (it.k !== "grp") e.style.stroke = "rgba(0,0,0,.35)"; else e.style.stroke = it.fill; }
        }
        if (it.s) {
          var top = it.k === "xls" ? Math.min(6, it.h * 0.22) : 0;
          var lines = it.s.split("\n"), size = it.fs || (it.h < 20 ? 11 : 12), lh = size * 1.15, cy = it.y + top + (it.h - top) / 2 - (lines.length - 1) * lh / 2;
          var tc = it.k === "xls" ? (it.fill && !light(it.fill) ? "tw" : "tb xlst") : it.fill ? (light(it.fill) ? "tb" : "tw") : it.k === "ext" ? "tw" : it.k === "pic" ? "tw" : "tb";
          lines.forEach(function (s, j) {
            mk("text", { class: tc + " bfin", x: r1(it.x + it.w / 2), y: r1(cy + j * lh), "font-size": size, "text-anchor": "middle", "dominant-baseline": "central" }, gR).textContent = s;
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
  var printBtn = btn("印刷・PDF", "図だけを印刷(送り先で「PDF に保存」を選ぶと PDF になる)", "bftool");
  bar.insertBefore(printBtn, zoomOut);
  var local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (local) bar.insertBefore(editBtn, fullBtn);
  // 図だけを見えない iframe に入れて印刷する。編集中の選択枠などは外す。色は画面どおりに出す(ライトモード)
  // 必ず 1 ページ: 図の範囲は 描いた物ぴったり(編集中の広い表示範囲は使わない)にして、用紙の残りいっぱいに縦横比を保って収める
  printBtn.addEventListener("click", function () {
    var bb = null;
    try { bb = svg.querySelector(":scope > g").getBBox(); } catch (e) {}
    var clone = svg.cloneNode(true);
    [].forEach.call(clone.querySelectorAll(".bfhandles, .bfhit"), function (e) { e.remove(); });
    clone.removeAttribute("style");
    if (bb && bb.width > 0) clone.setAttribute("viewBox", [bb.x - 4, bb.y - 4, bb.width + 8, bb.height + 8].map(r1).join(" "));
    clone.setAttribute("preserveAspectRatio", "xMidYMid meet");
    var orient = !bb || bb.width >= bb.height ? "landscape" : "portrait";
    var css = new URL("assets/css/style.css", location.href).href;
    var f = document.createElement("iframe");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
    document.body.appendChild(f);
    var d = f.contentDocument;
    d.open();
    d.write('<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>生産準備+ 業務フロー図</title>' +
      '<link rel="stylesheet" href="' + css + '">' +
      // ページの余白を 0 にすると、ブラウザが付ける上下の日付・題名・URL が出なくなる。余白は body の padding で取る
      "<style>@page { size: " + orient + "; margin: 0; }" +
      " html, body { margin: 0; height: 100%; overflow: hidden; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }" +
      " body { position: relative; padding: 6mm 6mm 9mm; box-sizing: border-box; }" +
      " .bfwrap { height: 100%; margin: 0; border: none; border-radius: 0; background: #fff; }" +
      " .bflow { display: block; width: 100%; height: 100%; min-width: 0 !important; max-height: none; }" +
      " .bfstamp { position: absolute; right: 6mm; bottom: 3mm; font-size: 8pt; line-height: 1; color: #4a5568; }</style>" +
      '</head><body><div class="bfwrap">' + clone.outerHTML + "</div>" +
      (data.saved ? '<div class="bfstamp">最終更新: ' + esc(data.saved) + "</div>" : "") + "</body></html>");
    d.close();
    var done = false;
    function go() {
      if (done) return;
      done = true;
      // 印刷画面を閉じたら片付ける(閉じるまで待たないブラウザもあるので afterprint で)
      f.contentWindow.addEventListener("afterprint", function () { setTimeout(function () { f.remove(); }, 500); });
      f.contentWindow.focus();
      f.contentWindow.print();
    }
    var link = d.querySelector("link");
    link.addEventListener("load", function () { setTimeout(go, 100); });
    setTimeout(go, 2000);
  });
  function setZoom(z) {
    zoom = Math.max(1, Math.min(3, z));
    layout();
  }
  // 全画面の図の幅。編集中は 右の欄(プロパティ)の幅だけ右に空きを足して、図の右端を欄の左まで動かせる様にする
  // (空きは .bfscroll の幅で取るので、図の範囲(viewBox)や印刷には入らない)
  var PANEL_SPACE = 300, scroller = svg.parentNode;
  function layout() {
    if (!wrap.classList.contains("full")) { svg.style.width = svg.style.minWidth = scroller.style.width = ""; return; }
    var w = Math.max(wrap.clientWidth, Math.round(1400 * zoom));
    svg.style.width = svg.style.minWidth = w + "px";
    scroller.style.width = editing ? w + PANEL_SPACE + "px" : "";
  }
  addEventListener("resize", layout);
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
    '<button type="button" data-a="straight" title="ほぼ縦・ほぼ横の線をきっちり縦・横にする(線を選んでいればその線だけ、選んでいなければ全部)">線をまっすぐ</button>' +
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
    layout();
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
  // 線をまっすぐ: ずれが STRAIGHT_PX 以内の区間を縦・横にそろえる。始点は動かさず、区間の先の点を前の点に合わせる
  // (縦の区間は x、横の区間は y だけを変えるので、縦横が交互に続く線でも隣の区間は崩れない)
  var STRAIGHT_PX = 8;
  function straighten() {
    var picked = sel.filter(function (i) { return data.items[i].t === "l"; });
    var targets = picked.length ? picked : data.items.map(function (_, i) { return i; }).filter(function (i) { return data.items[i].t === "l"; });
    var before = JSON.stringify(data.items), fixed = 0;
    targets.forEach(function (i) {
      var p = data.items[i].p;
      for (var k = 0; k < p.length - 1; k++) {
        var a = p[k], b = p[k + 1], dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]);
        if (dx > 0 && dx <= STRAIGHT_PX && dy > dx) { b[0] = a[0]; fixed++; }
        else if (dy > 0 && dy <= STRAIGHT_PX && dx > dy) { b[1] = a[1]; fixed++; }
      }
    });
    var scope = picked.length ? "選んだ線" : "全部の線";
    if (!fixed) { msg(scope + "に、傾いている所はありませんでした"); return; }
    undoStack.push(before); redoStack = [];
    render(); showPanel();
    msg(scope + "の " + fixed + " か所をまっすぐにしました(Ctrl+Z で戻せます)");
  }

  // 重なり順。描く層は 箱 → 線 → 文字 の順で決まっているので、同じ層(箱どうし・線どうし・文字どうし)の中で入れ替える
  //   top: 最前面 / bottom: 最背面 / up: 前面へ(重なっている物を 1 つ越える) / down: 背面へ
  function order(mode) {
    if (!sel.length) return;
    var arr = data.items.slice(), picked = sel.map(function (i) { return arr[i]; });
    var isSel = function (o) { return picked.indexOf(o) >= 0; };
    var bb = new Map();
    arr.forEach(function (o, i) { if (els[i]) bb.set(o, els[i].getBBox()); });
    var over = function (a, b) { var p = bb.get(a), q = bb.get(b); return p && q && p.x <= q.x + q.width && q.x <= p.x + p.width && p.y <= q.y + q.height && q.y <= p.y + p.height; };
    var moved = false;
    if (mode === "top" || mode === "bottom") {
      var rest = arr.filter(function (o) { return !isSel(o); }), ps = arr.filter(isSel);
      arr = mode === "top" ? rest.concat(ps) : ps.concat(rest);
      moved = arr.some(function (o, i) { return o !== data.items[i]; });
    } else {
      var up = mode === "up";
      picked.slice().sort(function (a, b) { return up ? arr.indexOf(b) - arr.indexOf(a) : arr.indexOf(a) - arr.indexOf(b); }).forEach(function (o) {
        var i = arr.indexOf(o), j = i;
        do { j += up ? 1 : -1; } while (j >= 0 && j < arr.length && (arr[j].t !== o.t || isSel(arr[j]) || !over(o, arr[j])));
        if (j < 0 || j >= arr.length) return;
        arr.splice(i, 1); arr.splice(j, 0, o);
        moved = true;
      });
    }
    if (!moved) { msg(mode === "up" || mode === "top" ? "これより前に重なっている物はありません" : "これより後ろに重なっている物はありません"); return; }
    snapshot();
    data.items = arr;
    msg("");
    select(picked.map(function (o) { return arr.indexOf(o); }));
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
    else if (a === "straight") straighten();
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
    var h = "", common = '<div class="bfrow"><button type="button" data-p="dup">複製</button><button type="button" data-p="del" class="ng">削除</button></div>' +
      '<p>重なり順(箱どうし・線どうし・文字どうし。線は箱より、文字は線より前)</p><div class="bfrow"><button type="button" data-o="top" title="Ctrl+Shift+]">最前面</button><button type="button" data-o="up" title="Ctrl+]">前面へ</button><button type="button" data-o="down" title="Ctrl+[">背面へ</button><button type="button" data-o="bottom" title="Ctrl+Shift+[">最背面</button></div>';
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
    else if (b.dataset.o) order(b.dataset.o);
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
    // 重なり順: Ctrl+] 前面へ / Ctrl+[ 背面へ / Shift を足すと最前面・最背面(JIS・US どちらの配列でも)
    if (mod && /^[\[\]{}]$/.test(ev.key)) {
      ev.preventDefault();
      var front = ev.key === "]" || ev.key === "}", most = ev.shiftKey || ev.key === "{" || ev.key === "}";
      order(most ? (front ? "top" : "bottom") : front ? "up" : "down");
      return;
    }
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
  // 保存した日時(印刷の右下に出す)。例: 2026-12-04 11:20
  function stamp(d) {
    var z = function (n) { return ("0" + n).slice(-2); };
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + " " + z(d.getHours()) + ":" + z(d.getMinutes());
  }
  function toJson(savedAt) {
    var body = data.items.map(function (it) { return JSON.stringify(it); }).join(",\n");
    var head = '{"v":1,' + (savedAt ? '"saved":' + JSON.stringify(savedAt) + "," : "") + '"view":' + JSON.stringify(data.view);
    return (head + ',"items":[\n' + body + "\n]}").replace(/<\//g, "<\\/");
  }
  async function save() {
    var f = window.sjpDeckFile;
    if (!f) throw new Error("保存の仕組み(text_edit.js)が読み込まれていません");
    render();
    var fh = await f.getDir(), file = await fh.getFile(), src = await file.text();
    var re = /(<script id="bflowData" type="application\/json">)([\s\S]*?)(<\/script>)/;
    if (!re.test(src)) throw new Error("index.html に図のデータ(bflowData)が見つかりません");
    var at = stamp(new Date()), json = toJson(at);
    var out = src.replace(re, function (m, a, b, c) { return a + "\n" + json + "\n    " + c; });
    var bk = await f.writeIndex(fh, file, src, out);
    data.saved = at;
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
