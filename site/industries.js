/* Industries: value added by industry, BEA GDP by Industry (UVA205, UGO205, UII205, TVA113). Uses helpers from app.js (window.EconApp). */
(function () {
  "use strict";
  var E = window.EconApp; if (!E) return;
  var $ = E.$, esc = E.esc, bn = E.bn, pct = E.pct, num = E.num, state = E.state, trunc = E.trunc;
  var t = E.t, nm = E.name, nameBi = E.nameBi, bdi = E.bdi, L = E.I18N;
  function rtl() { return L.isRTL(); }
  // A technical term used as a label: in Arabic the English follows in parentheses; in English it is capitalized.
  function term(k) { var s = E.term(k); return rtl() ? s : s.charAt(0).toUpperCase() + s.slice(1); }
  var T = E.DATA.industryTree, NODES = T.nodes, Y0 = 1997, Y1 = 2025, ROOT = "IND001";
  var byId = {}, kidsOf = {};
  NODES.forEach(function (n) { byId[n.id] = n; (kidsOf[n.parent] = kidsOf[n.parent] || []).push(n); });
  function kids(id) { return kidsOf[id] || []; }
  function yi(y) { return y - Y0; }
  function val(n, k, y) { var a = n[k]; var x = a ? a[yi(y)] : null; return x == null || isNaN(x) ? null : +x; }
  function path(id) { var p = []; for (var n = byId[id]; n; n = byId[n.parent]) p.unshift(n); return p; }
  function share(n, y) { var r = val(byId[ROOT], "va", y), v = val(n, "va", y); return r && v != null ? v / r : null; }
  function levelText(lv) {
    lv = lv || "";
    if (/^underlying/.test(lv)) return t("ind.level.underlying");
    if (/^published summary/.test(lv)) return t("ind.level.summary");
    return lv;
  }

  var mfg = NODES.filter(function (n) { return n.name === "Manufacturing"; })[0];
  var priv = NODES.filter(function (n) { return n.name === "Private industries"; })[0];
  if (!state.indView) state.indView = mfg && byId[mfg.parent] ? mfg.parent : (priv ? priv.id : ROOT);
  if (!state.indSel) state.indSel = state.indView;
  if (!state.indCmp) state.indCmp = [];
  if (!state.indMode) state.indMode = "va";

  /* ---------- squarified treemap (copied from consumption.js) ---------- */
  function squarify(items, x, y, w, h) {
    var out = [], rest = items.slice(), total = E.sum(items.map(function (d) { return d.value; })) || 1;
    var scale = (w * h) / total;
    rest.forEach(function (d) { d.area = d.value * scale; });
    function worst(row, side) {
      var s = E.sum(row.map(function (d) { return d.area; })), mx = 0, mn = Infinity;
      row.forEach(function (d) { mx = Math.max(mx, d.area); mn = Math.min(mn, d.area); });
      return Math.max(side * side * mx / (s * s), (s * s) / (side * side * mn));
    }
    function layRow(row) {
      var s = E.sum(row.map(function (d) { return d.area; }));
      if (w >= h) { var cw = s / h, cy = y; row.forEach(function (d) { var hh = d.area / cw; out.push({ d: d, x: x, y: cy, w: cw, h: hh }); cy += hh; }); x += cw; w -= cw; }
      else { var ch = s / w, cx = x; row.forEach(function (d) { var ww = d.area / ch; out.push({ d: d, x: cx, y: y, w: ww, h: ch }); cx += ww; }); y += ch; h -= ch; }
    }
    var row = [];
    while (rest.length) {
      var side = Math.min(w, h), next = rest[0];
      if (!row.length || worst(row.concat([next]), side) <= worst(row, side)) { row.push(rest.shift()); }
      else { layRow(row); row = []; }
    }
    if (row.length) layRow(row);
    return out;
  }

  function treemap(node, y, W) {
    var H = Math.round(Math.max(320, Math.min(560, W * 0.62))), ci = 0, R = rtl();
    // RTL: mirror the layout so the largest tile sits top-right, and anchor labels at each tile's right edge.
    var anchor = R ? ' direction="rtl" text-anchor="start"' : "";
    var items = kids(node.id).map(function (n) { return { node: n, value: val(n, "va", y) }; })
      .filter(function (d) { return d.value > 0; }).sort(function (a, b) { return b.value - a.value; });
    var out = squarify(items, 0, 0, W, H).map(function (c) {
      var n = c.d.node, s = share(n, y), drill = kids(n.id).length > 0, name = nm(n.name);
      var cx = R ? W - c.x - c.w : c.x, tx = (R ? cx + c.w - 2 - 8 : cx + 8).toFixed(1);
      var label = s != null ? t("ind.tileLabel", { name: name, value: bn(c.d.value), share: pct(s) }) : t("ind.tileLabelBare", { name: name, value: bn(c.d.value) }), txt = "";
      if (c.w > 64 && c.h > 30) {
        txt += '<text x="' + tx + '" y="' + (c.y + 18).toFixed(1) + '"' + anchor + ">" + esc(trunc(name, Math.max(4, Math.floor((c.w - 14) / 6.6)))) + "</text>";
        if (c.h > 48) txt += '<text class="x-tm__fig" x="' + tx + '" y="' + (c.y + 34).toFixed(1) + '"' + anchor + ">" + esc(bn(c.d.value)) + (c.w > 150 && s != null ? " · " + esc(t("ind.ofGdp", { pct: pct(s) })) : "") + "</text>";
      }
      return '<g class="x-tm__tile' + (n.id === state.indSel ? " is-sel" : "") + '" tabindex="0" role="button" data-tile="' + n.id + '" aria-label="' + esc(t(drill ? "ind.tileOpen" : "ind.tileShow", { label: label })) + '"><title>' + esc(label) + '</title><rect x="' + cx.toFixed(1) + '" y="' + c.y.toFixed(1) + '" width="' + Math.max(0, c.w - 2).toFixed(1) + '" height="' + Math.max(0, c.h - 2).toFixed(1) + '" rx="6" style="fill:var(--chart-' + ((ci++ % 7) + 1) + ')"/>' + txt + "</g>";
    }).join("");
    return '<svg class="x-tm" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="group" aria-label="' + esc(t("ind.treemapLabel", { name: nm(node.name), year: y })) + '">' + out + "</svg>";
  }

  /* ---------- small inline SVG line chart ---------- */
  function lines(series, fmt, W, H) {
    var R = rtl(), pad = { l: R ? 112 : 56, r: 16, t: 10, b: 22 }, all = [];
    series.forEach(function (s) { s.data.forEach(function (v) { if (v != null) all.push(v); }); });
    if (!all.length) return '<p class="fineprint">' + esc(t("ind.noData")) + "</p>";
    var mn = Math.min(0, Math.min.apply(null, all)), mx = Math.max.apply(null, all) || 1;
    // RTL: mirror the time axis (earliest year on the right) and put the value labels on the right edge.
    // Positions are mirrored; text anchors stay logical and follow the svg's direction.
    function M(x) { return R ? W - x : x; }
    function X(i) { return M(pad.l + (W - pad.l - pad.r) * i / (Y1 - Y0)); }
    function Yp(v) { return pad.t + (H - pad.t - pad.b) * (1 - (v - mn) / (mx - mn || 1)); }
    var g = "";
    [mn, (mn + mx) / 2, mx].forEach(function (v) {
      g += '<line x1="' + M(pad.l) + '" x2="' + M(W - pad.r) + '" y1="' + Yp(v).toFixed(1) + '" y2="' + Yp(v).toFixed(1) + '" style="stroke:var(--stroke-secondary)"/>' +
        '<text x="' + M(pad.l - 6) + '" y="' + (Yp(v) + 4).toFixed(1) + '" text-anchor="end" style="font:var(--type-caption);fill:var(--text-secondary)">' + esc(fmt(v)) + "</text>";
    });
    [Y0, 2011, Y1].forEach(function (y) { g += '<text x="' + X(y - Y0).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" style="font:var(--type-caption);fill:var(--text-secondary)">' + y + "</text>"; });
    series.forEach(function (s) {
      var d = "", pen = false;
      s.data.forEach(function (v, i) { if (v == null) { pen = false; return; } d += (pen ? "L" : "M") + X(i).toFixed(1) + " " + Yp(v).toFixed(1); pen = true; });
      g += '<path d="' + d + '" fill="none" style="stroke:' + s.color + ';stroke-width:1.5;stroke-linejoin:round"><title>' + esc(s.name) + "</title></path>";
    });
    var leg = '<p class="x-sub">' + series.map(function (s) { return '<span style="color:' + s.color + '">●</span> ' + esc(s.name); }).join(" &nbsp; ") + "</p>";
    var aria = t("ind.chartAria", { names: series.map(function (s) { return s.name; }).join(R ? "، " : ", "), range: L.fmtRange(Y0, Y1) });
    return leg + '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" style="direction:' + L.dir() + '" role="img" aria-label="' + esc(aria) + '">' + g + "</svg>";
  }
  function yrs() { var a = []; for (var y = Y0; y <= Y1; y++) a.push(y); return a; }

  /* ---------- view ---------- */
  function clampYear() {
    var sel = E.yearSelect;
    if (sel) Array.prototype.forEach.call(sel.options, function (o) { o.disabled = +o.value < Y0 || +o.value > Y1; });
    if (state.year < Y0 || state.year > Y1) { state.year = Math.min(Y1, Math.max(Y0, state.year)); if (sel) sel.value = String(state.year); }
  }
  function crumbs() {
    var p = path(state.indView);
    return '<nav class="x-crumbs" aria-label="' + esc(t("ind.crumbsLabel")) + '">' + p.map(function (n, i) {
      return (i ? '<span aria-hidden="true">›</span>' : "") + (i === p.length - 1 ? '<span aria-current="page">' + nameBi(n.name) + "</span>" : '<button type="button" data-crumb="' + n.id + '">' + esc(nm(n.name)) + "</button>");
    }).join("") + "</nav>";
  }
  function modes() { return { va: term("valueAdded"), share: t("ind.mode.share"), go: term("grossOutput") }; }
  function compareCard() {
    var c = state.indCmp, m = state.indMode, MODES = modes();
    var toggle = '<div class="x-amounts" role="group" aria-label="' + esc(t("ind.measure")) + '">' + Object.keys(MODES).map(function (k) {
      return '<button class="btn" type="button" data-cmode="' + k + '" aria-pressed="' + (k === m) + '">' + esc(MODES[k]) + "</button>";
    }).join("") + "</div>";
    if (!c.length) return toggle + '<p class="fineprint">' + esc(t("ind.cmpEmpty", { n: num(4) })) + "</p>";
    var series = c.map(function (id, i) {
      var n = byId[id];
      return { name: nm(n.name), color: "var(--chart-" + (i + 1) + ")", data: yrs().map(function (y) { return m === "share" ? share(n, y) : val(n, m, y); }) };
    });
    var fmt = m === "share" ? function (v) { return pct(v); } : function (v) { return bn(v); };
    var list = '<div class="x-rows">' + c.map(function (id) {
      var name = nm(byId[id].name);
      return '<div class="x-row"><span>' + esc(name) + '</span><b><button type="button" data-rm="' + id + '" aria-label="' + esc(t("ind.removeLabel", { name: name })) + '">' + esc(t("ind.remove")) + "</button></b></div>";
    }).join("") + "</div>";
    var warn = state.indMixed ? '<p class="fineprint">' + esc(t("ind.notComparable", { go: term("grossOutput"), ii: E.term("intermediateInputs"), va: E.term("valueAdded"), gdp: E.term("gdp") })) + "</p>" : "";
    return toggle + warn + lines(series, fmt, 640, 260) + list;
  }
  function view(el) {
    clampYear(); state.back = null;
    var y = state.year, node = byId[state.indView] || byId[ROOT], W = Math.max(280, Math.round(el.clientWidth || 640)), ns = share(node, y);
    var negs = kids(node.id).filter(function (n) { var v = val(n, "va", y); return v != null && v <= 0; });
    var drawn = kids(node.id).some(function (n) { return val(n, "va", y) > 0; });
    el.innerHTML = '<section class="section"><div class="head"><p class="head__eyebrow">' + esc(t("ind.eyebrow", { year: y })) + "</p><h2>" + t("ind.heading", { name: esc(nm(node.name)), value: esc(bn(val(node, "va", y))) }) + "</h2>" +
      '<p class="head__sub">' + esc(ns != null ? t("ind.subShare", { pct: pct(ns) }) : t("ind.sub")) + "</p></div>" + crumbs() +
      '<div class="x-search"><input class="x-field" id="x-iq" type="search" autocomplete="off" placeholder="' + esc(t("ind.searchPlaceholder", { n: num(NODES.length) })) + '" aria-label="' + esc(t("ind.searchLabel")) + '" /><div class="x-results" id="x-ires" role="listbox"></div></div>' +
      (drawn ? '<div class="x-tm-wrap">' + treemap(node, y, W) + "</div>" : '<p class="fineprint">' + esc(t("ind.noDetail", { name: nm(node.name) })) + "</p>") +
      (negs.length ? '<div class="x-rows"><p class="x-sub">' + esc(t("ind.negative", { year: y })) + "</p>" + negs.map(function (n) { return '<div class="x-row"><b><button type="button" data-tile="' + n.id + '">' + esc(nm(n.name)) + "</button></b><span>" + esc(bn(val(n, "va", y))) + "</span></div>"; }).join("") + "</div>" : "") +
      "</section>" +
      '<section class="section" id="x-cmp"><div class="head"><h2>' + esc(t("ind.cmpHead", { range: L.fmtRange(Y0, Y1) })) + '</h2></div><div id="x-cmp-body">' + compareCard() + "</div></section>" +
      '<p class="fineprint">' + t("ind.source", { t1: bdi("UVA205"), t2: bdi("UGO205"), t3: bdi("UII205"), t4: bdi("TVA113") }) + "</p>";
    wire(el); panel();
  }
  function tileAct(id) { if (kids(id).length) state.indView = id; state.indSel = id; view($("x-view")); }
  function wireCmp() {
    var b = $("x-cmp-body");
    b.querySelectorAll("[data-cmode]").forEach(function (x) { x.addEventListener("click", function () {
      if (state.indMode !== x.dataset.cmode && (state.indMode === "go" || x.dataset.cmode === "go")) state.indMixed = true;
      state.indMode = x.dataset.cmode; b.innerHTML = compareCard(); wireCmp(); }); });
    b.querySelectorAll("[data-rm]").forEach(function (x) { x.addEventListener("click", function () {
      state.indCmp = state.indCmp.filter(function (i) { return i !== x.dataset.rm; }); b.innerHTML = compareCard(); wireCmp(); }); });
  }
  function wire(el) {
    el.querySelectorAll("[data-tile]").forEach(function (tl) {
      tl.addEventListener("click", function () { tileAct(tl.dataset.tile); });
      tl.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tileAct(tl.dataset.tile); } });
    });
    el.querySelectorAll("[data-crumb]").forEach(function (b) { b.addEventListener("click", function () { state.indView = state.indSel = b.dataset.crumb; view($("x-view")); }); });
    var q = $("x-iq"), res = $("x-ires");
    q.addEventListener("input", function () {
      var f = E.fold(q.value.trim());
      if (!f) { res.innerHTML = ""; return; }
      // Match the English name and the Arabic official name, whichever language is shown.
      var hits = NODES.filter(function (n) { return E.nameMatch(n.name, f); });
      res.innerHTML = hits.slice(0, 12).map(function (n) {
        return '<button type="button" role="option" data-pick="' + n.id + '">' + esc(nm(n.name)) + (byId[n.parent] ? "<small>" + esc(t("ind.in", { name: nm(byId[n.parent].name) })) + "</small>" : "") + "</button>";
      }).join("") + (hits.length ? "" : '<p class="fineprint">' + esc(t("ind.searchNone")) + "</p>");
      res.querySelectorAll("[data-pick]").forEach(function (b) { b.addEventListener("click", function () {
        var n = byId[b.dataset.pick]; state.indSel = n.id; state.indView = kids(n.id).length ? n.id : (n.parent && byId[n.parent] ? n.parent : ROOT); view($("x-view")); }); });
    });
    wireCmp();
  }
  function ioOf(n) { for (var a = n; a; a = byId[a.parent]) if (a.ioCode) return { code: a.ioCode, via: a === n ? null : a }; return null; }
  function panel() {
    var y = state.year, n = byId[state.indSel] || byId[state.indView], va = val(n, "va", y), go = val(n, "go", y), ii = val(n, "ii", y), prev = y > Y0 ? val(n, "va", y - 1) : null;
    var s = share(n, y), io = ioOf(n), item = io ? E.ITEMS.filter(function (i) { return i.id === "C_" + io.code; })[0] : null;
    // l and sm are HTML; v is HTML.
    function row(l, sm, v) { return '<div class="row"><dt>' + l + (sm ? " <small>" + sm + "</small>" : "") + "</dt><dd>" + v + "</dd></div>"; }
    var inc = "";
    if (n.comp && va) {
      inc = '<p class="x-sub">' + t("ind.incomeHead", { va: esc(E.term("valueAdded")), table: bdi("TVA113") }) + '</p><div class="breakdown"><dl>' +
        [["compensation", "comp"], ["taxesLessSubsidies", "tax"], ["grossOperatingSurplus", "gos"]].map(function (r) {
          var v = val(n, r[1], y); return row(esc(term(r[0])), v != null ? esc(t("ind.ofVa", { pct: pct(v / va) })) : "", v != null ? bn(v) : "–");
        }).join("") + "</dl></div>";
    }
    var par = byId[n.parent];
    $("x-panel").innerHTML = '<p class="x-sub">' + y + (par ? " · " + esc(t("ind.in", { name: nm(par.name) })) : "") + "</p><h3>" + nameBi(n.name) + "</h3>" +
      (/^underlying/.test(n.level || "") ? '<p><span class="chip">' + esc(t("ind.underlying")) + "</span></p>" : "") +
      '<div><p class="stat__fig">' + (va != null ? bn(va) : "–") + '</p><p class="x-sub">' + t("ind.vaLabel", { va: esc(term("valueAdded")), table: bdi("UVA205") }) + "</p></div>" +
      '<div class="breakdown"><dl>' +
      row(esc(t("ind.shareOfGdp")), "", s != null ? pct(s) : "–") +
      row(esc(t("ind.changeFrom", { year: y - 1 })), "", va != null && prev ? E.growth(va / prev - 1) : "–") +
      row(esc(term("grossOutput")), t("ind.goNote", { table: bdi("UGO205"), ii: esc(E.term("intermediateInputs")), gdp: esc(E.term("gdp")) }), go != null ? bn(go) : "–") +
      row(esc(term("intermediateInputs")), bdi("UII205"), ii != null ? bn(ii) : "–") +
      row(esc(t("ind.vaRatio")), "", va != null && go ? pct(va / go) : "–") + "</dl></div>" + inc +
      lines([{ name: term("valueAdded"), color: "var(--chart-ink)", data: yrs().map(function (yy) { return val(n, "va", yy); }) },
        { name: term("grossOutput"), color: "var(--chart-ink-2)", data: yrs().map(function (yy) { return val(n, "go", yy); }) }], function (v) { return bn(v); }, 320, 160) +
      '<div class="links"><button class="btn" type="button" data-act="cmp"' + (state.indCmp.indexOf(n.id) >= 0 || state.indCmp.length >= 4 ? " disabled" : "") + ">" + esc(t("ind.addCmp")) + "</button>" +
      (io ? '<a class="btn" href="#connections" data-act="io">' + esc(t("ind.ioLink", { year: 2023 })) + "</a>" : "") +
      (item ? '<button class="btn" type="button" data-act="dollar">' + esc(t("ind.follow", { amount: num(100) })) + "</button>" : "") + "</div>" +
      (io && io.via ? '<p class="fineprint">' + esc(t("ind.via", { name: nm(io.via.name) })) + "</p>" : "") +
      '<p class="fineprint">' + t("ind.lineLevel", { line: bdi(esc(String(n.line))), level: esc(levelText(n.level)) }) + "</p>";
    var pn = $("x-panel");
    pn.querySelectorAll("[data-act]").forEach(function (b) { b.addEventListener("click", function (e) {
      var k = b.dataset.act;
      if (k === "cmp") {
        if (state.indCmp.length < 4 && state.indCmp.indexOf(n.id) < 0) state.indCmp.push(n.id);
        $("x-cmp-body").innerHTML = compareCard(); wireCmp(); panel();
      } else if (k === "io") { e.preventDefault(); state.ioCode = io.code; location.hash = "connections"; }
      else { state.item = item.id; state.amount = 100; state.filter = ""; state.back = n.name; location.hash = "dollar"; }
    }); });
  }

  window.addEventListener("resize", function () { if (location.hash === "#industries") view($("x-view")); });
  E.register("industries", view);
})();
