/* American Economy Explorer, build 1: Overview and Follow the Dollar. */
(function () {
  "use strict";
  var DATA = JSON.parse(document.getElementById("econ-data").textContent);
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var state = { year: 2025, node: null, amount: 100, item: null, filter: "" };

  /* ---------- formatting: locale-aware through I18N ---------- */
  var L = window.I18N, t = L.t, term = L.term, nm = L.name, nameBi = L.nameBi, bdi = L.bdi;
  function num(v, d) { return L.fmtNum(v, d || 0); }
  function bn(v) { return L.fmtBn(v); }
  function usd(v) { return L.fmtUSD(v); }
  function pct(v, d) { return L.fmtPct(v, d); }
  function growth(g) {
    if (g == null || !isFinite(g)) return '<span class="muted">' + t("unit.yoyNone") + "</span>";
    return g >= 0 ? '<span class="x-up" title="' + esc(t("unit.yoyUp", { pct: pct(g) })) + '">▲ ' + pct(g) + "</span>"
      : '<span class="x-down" title="' + esc(t("unit.yoyDown", { pct: pct(-g) })) + '">▼ ' + pct(-g) + "</span>";
  }
  function rtl() { return L.dir() === "rtl"; }
  function trunc(s, n) { return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  // Search helpers shared by the section files: Arabic official names and an Arabic-tolerant key
  // (drop diacritics/tatweel, unify alef, yaa and taa marbuta forms).
  var AR = null;
  function arName(s) {
    if (!AR) { AR = {}; try { var el = document.getElementById("names-ar"); if (el && el.textContent.trim()) AR = JSON.parse(el.textContent); } catch (e) {} }
    return AR[s] || "";
  }
  function fold(s) { return String(s || "").toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647"); }
  function nameMatch(name, f) { return !!f && (fold(name).indexOf(f) >= 0 || fold(arName(name)).indexOf(f) >= 0); }

  /* ---------- GDP model (NIPA 1.1.5) ---------- */
  var G = DATA.gdpTree, Y0 = G.years[0], Y1 = G.years[1], byId = {};
  G.nodes.forEach(function (n) { byId[n.id] = n; });
  var ROOT = byId.A191RC;
  function kids(id) { return G.nodes.filter(function (n) { return n.parent === id; }); }
  function effSign(n) { var s = 1; while (n) { s *= n.sign; n = byId[n.parent]; } return s; }
  function val(n, y) { var v = n.v[y - Y0]; return v == null ? null : v * effSign(n); }
  function yoy(n, y) { var a = n.v[y - Y0], b = n.v[y - 1 - Y0]; return y <= Y0 || a == null || !b ? null : a / b - 1; }
  function spark(n, y) {
    var pts = [], lo = Infinity, hi = -Infinity;
    n.v.forEach(function (v) { if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } });
    var span = hi - lo || 1, w = Y1 - Y0;
    var fx = function (f) { return (rtl() ? 200 - f * 200 : f * 200).toFixed(1); }; // RTL: earliest year on the right
    n.v.forEach(function (v, i) { if (v != null) pts.push(fx(i / w) + "," + (34 - (v - lo) / span * 32).toFixed(1)); });
    var xm = fx((y - Y0) / w);
    return '<svg viewBox="0 0 200 36" preserveAspectRatio="none" role="img" aria-label="' + esc(t("panel.sparkLabel", { name: nm(n.name), range: L.fmtRange(Y0, Y1) })) +
      '"><line x1="' + xm + '" x2="' + xm + '" y1="0" y2="36" stroke="var(--stroke-primary)" vector-effect="non-scaling-stroke"/><polyline class="x-spark" points="' + pts.join(" ") + '"/></svg>';
  }

  /* ---------- I-O model (BEA 2023): pure functions ---------- */
  var IO = DATA.io, NI = IO.industries.length, NC = IO.commodities.length, cIdx = {};
  IO.commodities.forEach(function (c, i) { cIdx[c.code] = i; });
  function matVec(M, v) { return M.map(function (r) { var s = 0; for (var j = 0; j < r.length; j++) s += r[j] * v[j]; return s; }); }
  function sum(v) { return v.reduce(function (s, a) { return s + a; }, 0); }
  function yVector(item, A) {
    var y = new Array(NC).fill(0);
    Object.keys(item.y).forEach(function (k) { if (k in cIdx) y[cIdx[k]] += item.y[k] * A; });
    return y;
  }
  function inverseIminus(Am) { // (I − A)^−1 by Gauss–Jordan
    var n = Am.length, M = Am.map(function (r, i) { return r.map(function (a, j) { return (i === j ? 1 : 0) - a; }).concat(r.map(function (_, j) { return i === j ? 1 : 0; })); });
    for (var c = 0; c < n; c++) {
      var p = c; for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      var t = M[c]; M[c] = M[p]; M[p] = t;
      var d = M[c][c]; for (var k = 0; k < 2 * n; k++) M[c][k] /= d;
      for (r = 0; r < n; r++) if (r !== c && M[r][c]) { var f = M[r][c]; for (k = 0; k < 2 * n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map(function (r) { return r.slice(n); });
  }
  var Lii = null;
  function leontief() { return Lii || (Lii = inverseIminus(IO.Aii)); }
  function trace(item, A) {
    var ys = yVector(item, A);
    var importsFinal = 0; ys.forEach(function (v, c) { importsFinal += IO.m[c] * v; });
    var yd = ys.map(function (v, c) { return (1 - IO.m[c]) * v; });
    var direct = matVec(IO.D, yd), x = matVec(IO.TRd, yd);
    var indirect = x.map(function (v, i) { return v - direct[i]; });
    var mul = function (k) { return x.map(function (v, i) { return IO[k][i] * v; }); };
    var va = mul("va"), comp = mul("comp"), tax = mul("tax"), gos = mul("gos"), imported = sum(mul("mi"));
    var r = { A: A, direct: direct, indirect: indirect, x: x, va: va, comp: comp, importsFinal: importsFinal, importedInputs: imported };
    r.tot = { x: sum(x), direct: sum(direct), indirect: sum(indirect), va: sum(va), comp: sum(comp), tax: sum(tax), gos: sum(gos) };
    r.check = r.tot.va + imported + importsFinal;
    return r;
  }
  function topIdx(v, n) { return v.map(function (a, i) { return i; }).sort(function (a, b) { return v[b] - v[a]; }).slice(0, n); }

  /* ---------- Overview ---------- */
  var COMPONENTS = ["DPCERC", "A006RC", "A822RC", "B020RC", "B021RC"];
  function viewOverview(el) {
    var y = state.year, gdp = val(ROOT, y);
    var vals = COMPONENTS.map(function (id) { return val(byId[id], y) || 0; });
    var pos = Math.max.apply(null, vals.concat(0)), neg = Math.max.apply(null, vals.map(function (v) { return -v; }).concat(0));
    var span = pos + neg || 1, zero = neg / span * 100;
    var bars = COMPONENTS.map(function (id, k) {
      var v = vals[k], w = Math.abs(v) / span * 100, start = v >= 0 ? zero : zero - w;
      return '<button class="x-bar' + (state.node === id ? " is-on" : "") + '" data-node="' + id + '" type="button"><span>' + esc(t("overview.comp." + id)) +
        '</span><span class="x-bar__track" style="--zero:' + zero.toFixed(2) + '%"><span class="x-bar__fill' + (v < 0 ? " is-neg" : "") +
        '" style="inset-inline-start:' + start.toFixed(2) + "%;width:" + w.toFixed(2) + '%"></span></span><span class="x-bar__val">' + bn(v) + "<small>" + t("unit.ofGdp", { pct: pct(v / gdp) }) + "</small></span></button>";
    }).join("");
    var cards = DATA.headlines.map(function (h) {
      var k = "headline." + h.key + ".", note = t(k + "note", null, h.note || "");
      var value = typeof h.value === "number" ? num(h.value, Math.abs(h.value) < 100 ? 1 : 0) : esc(h.value);
      return "<div><h3>" + esc(t(k + "label", null, h.label)) + '</h3><p class="quote">' + value +
        "</p><p>" + esc(t(k + "unit", null, h.unit)) + " · " + esc(t(k + "period", null, h.period)) + "</p>" + (note ? '<p class="fineprint">' + esc(note) + "</p>" : "") +
        '<p><a class="link" href="' + esc(h.url) + '" target="_blank" rel="noopener" lang="en" dir="ltr">' + esc(h.source) + (h.series ? " · " + esc(h.series) : "") + "</a></p></div>";
    }).join("");
    el.innerHTML =
      '<section class="section"><div class="head"><p class="head__eyebrow">' + esc(t("overview.eyebrow", { year: y })) + "</p><h2>" + esc(t("overview.gdpHero", { year: y, gdp: bn(gdp) })) + "</h2></div>" +
      '<section class="stats"><div class="stat"><span class="stat__fig">' + bn(gdp) + '</span><span class="stat__label">' + t("overview.gdpLabel", { measure: esc(t("measure.finalExpenditure")), table: bdi("1.1.5") }) + "</span></div>" +
      '<div class="stat"><span class="stat__fig">' + growth(yoy(ROOT, y)) + '</span><span class="stat__label">' + esc(t("overview.changeFrom", { year: y - 1 })) + "</span></div></section></section>" +
      '<section class="section"><div class="head"><h2>' + esc(t("overview.barsTitle")) + '</h2><p class="head__sub">' + esc(t("overview.barsSub")) + '</p></div><div class="x-bars">' + bars + "</div></section>" +
      '<section class="section"><div class="head"><h2>' + esc(t("overview.headlines")) + '</h2></div><div class="cards">' + cards + "</div></section>";
    el.querySelectorAll(".x-bar").forEach(function (b) { b.addEventListener("click", function () { state.node = b.dataset.node; render(); }); });
    panelNode(state.node || "DPCERC");
  }
  function panelNode(id) {
    var n = byId[id], y = state.year, gdp = val(ROOT, y), v = val(n, y);
    var rows = kids(id).map(function (c) {
      var cv = val(c, y), name = kids(c.id).length ? '<button type="button" data-node="' + c.id + '">' + esc(nm(c.name)) + "</button>" : esc(nm(c.name));
      return '<div class="x-row"><b>' + name + "</b><span>" + bn(cv) + '</span><span class="x-sub">' + t("unit.ofParent", { pct: pct(cv / v) }) + " · " + t("unit.ofGdp", { pct: pct(cv / gdp) }) + " · " + growth(yoy(c, y)) +
        "</span>" + spark(c, y) + '<span class="x-sub">' + t("panel.tableLine", { table: bdi("1.1.5"), line: bdi(c.line) }) + "</span></div>";
    }).join("");
    var up = n.parent && n.parent !== "A191RC" ? '<p><button class="link" type="button" data-node="' + n.parent + '" style="all:unset;cursor:pointer;text-decoration:underline">' + esc(t("ui.back", { name: nm(byId[n.parent].name) })) + "</button></p>" : "";
    var explore = id === "DPCERC" ? '<p><a class="btn" href="#consumption">' + esc(t("panel.exploreConsumption")) + "</a></p>" : "";
    $("x-panel").innerHTML = up + '<p class="x-sub">' + y + " · " + t("panel.tableLine", { table: bdi("1.1.5"), line: bdi(n.line) }) + "</p><h3>" + nameBi(n.name) + '</h3><p class="stat__fig">' + bn(v) + "</p><p>" + t("unit.ofGdp", { pct: pct(v / gdp) }) + " · " + growth(yoy(n, y)) + "</p>" + explore +
      spark(n, y).replace("<svg", '<svg style="width:100%;height:56px"') + '<p class="x-sub">' + esc(t("panel.history", { range: L.fmtRange(Y0, Y1) })) + "</p>" +
      (rows ? '<div class="x-rows">' + rows + "</div>" : '<p class="fineprint">' + esc(t("panel.noDetail")) + "</p>");
    $("x-panel").querySelectorAll("button[data-node]").forEach(function (b) { b.addEventListener("click", function () { state.node = b.dataset.node; render(); }); });
  }

  /* ---------- Follow the Dollar ---------- */
  var ITEMS = IO.finalDemandItems, KINDS = ["pce", "finaldemand", "commodity"];
  function kindLabel(k) { return t("dollar.kind." + k); }
  state.item = (ITEMS.filter(function (i) { return i.name === "Purchased meals and beverages"; })[0] || ITEMS[0]).id;
  function itemById(id) { return ITEMS.filter(function (i) { return i.id === id; })[0]; }
  function options() {
    var f = state.filter.toLowerCase();
    var hit = function (i) { return i.name.toLowerCase().indexOf(f) >= 0 || nm(i.name).toLowerCase().indexOf(f) >= 0; };
    return KINDS.map(function (k) {
      var o = ITEMS.filter(function (i) { return i.kind === k && (!f || hit(i) || i.id === state.item); })
        .map(function (i) { return '<option value="' + i.id + '"' + (i.id === state.item ? " selected" : "") + ">" + esc(nm(i.name)) + "</option>"; }).join("");
      return o ? '<optgroup label="' + esc(kindLabel(k)) + '">' + o + "</optgroup>" : "";
    }).join("");
  }
  function viewDollar(el) {
    var amounts = [1, 10, 100, 1000].map(function (a) { return '<button class="btn" type="button" data-amt="' + a + '" aria-pressed="' + (state.amount === a) + '">' + usd(a).replace(/\.00(?=\u2069|$)/, "") + "</button>"; }).join("");
    var back = state.back ? '<p><a class="link" href="#consumption">' + esc(t("ui.backTo", { name: nm(state.back) })) + "</a></p>" : "";
    el.innerHTML =
      '<section class="section">' + back + '<div class="head"><p class="head__eyebrow">' + esc(t("nav.dollar")) + "</p><h2>" + esc(t("dollar.title")) + "</h2></div>" +
      '<div class="x-controls"><div class="x-amounts" role="group" aria-label="' + esc(t("dollar.amountLabel")) + '">' + amounts + '<label class="fineprint" for="x-amt">' + esc(t("dollar.custom")) + '</label><input class="x-field" id="x-amt" type="number" min="0.01" step="any" dir="ltr" value="' + state.amount + '" /></div>' +
      '<div class="x-pick"><input class="x-field" id="x-q" type="search" placeholder="' + esc(t("dollar.search")) + '" aria-label="' + esc(t("dollar.searchLabel")) + '" value="' + esc(state.filter) + '" /><select class="x-field" id="x-item" aria-label="' + esc(t("dollar.itemLabel")) + '">' + options() + "</select></div></div></section>" +
      '<div id="x-result"></div>';
    el.querySelectorAll("[data-amt]").forEach(function (b) { b.addEventListener("click", function () { state.amount = +b.dataset.amt; viewDollar(el); }); });
    $("x-amt").addEventListener("change", function () { var v = parseFloat(this.value); if (v > 0) { state.amount = v; viewDollar(el); } });
    $("x-q").addEventListener("input", function () { state.filter = this.value; $("x-item").innerHTML = options(); });
    $("x-item").addEventListener("change", function () { state.item = this.value; renderResult(); });
    renderResult();
  }
  function renderResult() {
    var item = itemById(state.item), r = trace(item, state.amount), T = r.tot, A = r.A;
    var card = function (fig, label, extra) { return "<div><h3>" + fig + "</h3><p>" + esc(label) + "</p>" + (extra ? '<p class="fineprint">' + esc(extra) + "</p>" : "") + "</div>"; };
    var rows = topIdx(r.x, 15).map(function (i) {
      var c = function (k) { return esc(t("dollar.col." + k)); };
      return '<tr><th scope="row"><a class="link" href="#connections" onclick="EconApp.state.ioCode=this.dataset.io" data-io="' + esc(IO.industries[i].code) + '">' + esc(nm(IO.industries[i].name)) + '</a></th><td class="num" data-label="' + c("direct") + '">' + usd(r.direct[i]) + '</td><td class="num" data-label="' + c("indirect") + '">' + usd(r.indirect[i]) +
        '</td><td class="num" data-label="' + c("total") + '">' + usd(r.x[i]) + '</td><td data-label="' + c("va") + '">' + usd(r.va[i]) + '</td><td data-label="' + c("comp") + '">' + usd(r.comp[i]) + "</td></tr>";
    }).join("");
    var tol = IO.validation.maxAbsDiffVsPublishedIxCTotalRequirements;
    var itemName = L.lang === "en" ? item.name.toLowerCase() : nm(item.name);
    var cols = ["industry", "direct", "indirect", "total", "va", "comp"].map(function (k) { return '<th scope="col">' + esc(t("dollar.col." + k)) + "</th>"; }).join("");
    var explainer = t("dollar.explainer", {
      ioYear: 2023, formula: bdi("x = (I − A)<sup>−1</sup> y"), tol: bdi(tol.toPrecision(3)),
      gdp: esc(term("gdp")), va: esc(term("valueAdded")), go: esc(term("grossOutput")), tr: esc(term("totalRequirements"))
    });
    $("x-result").innerHTML =
      '<section class="section"><div class="head"><p class="head__eyebrow">' + esc(t("measure.grossOutput")) + " · " + esc(t("measure.modeled")) + "</p><h2>" + esc(t("dollar.headline", { amount: usd(A), item: itemName, output: usd(T.x) })) +
      '</h2><p class="head__sub x-check">' + esc(t("dollar.check", { sum: usd(r.check), amount: usd(A) })) + "</p></div>" +
      '<div class="cards">' + card(usd(T.x), t("dollar.totalOutput")) + card(usd(T.direct), t("dollar.direct")) + card(usd(T.indirect), t("dollar.indirect")) +
      card(usd(T.va), t("dollar.vaUS"), t("dollar.vaSplit", { comp: usd(T.comp), tax: usd(T.tax), gos: usd(T.gos) })) +
      card(usd(r.importedInputs), t("dollar.importedInputs")) + card(usd(r.importsFinal), t("dollar.importedFinal")) + "</div></section>" +
      '<section class="section"><div class="head"><h2>' + esc(t("dollar.flowTitle")) + '</h2><p class="head__sub">' + esc(t("dollar.flowSub")) + "</p></div>" + sankey(r) + "</section>" +
      '<section class="section"><div class="head"><h2>' + esc(t("dollar.topTitle", { n: 15 })) + '</h2></div><div class="table-wrap"><table><thead><tr>' + cols + "</tr></thead><tbody>" + rows + "</tbody></table></div></section>" +
      '<section class="section"><div class="head"><p class="head__eyebrow">' + esc(t("measure.modeled")) + "</p><h2>" + esc(t("dollar.modelTitle")) + '</h2></div><div class="prose"><p>' + explainer + "</p></div></section>";
    panelItem(item);
  }
  function sankey(r) {
    var LI = leontief(), A = r.A, d1 = topIdx(r.direct, 6), d2 = topIdx(r.indirect, 8);
    var rest = function (top) { var s = {}; top.forEach(function (i) { s[i] = 1; }); var o = []; for (var i = 0; i < NI; i++) if (!s[i]) o.push(i); return o; };
    var g = function (idx, v, name) { return { name: name, v: idx.reduce(function (s, i) { return s + v[i]; }, 0), m: idx }; };
    var c1 = d1.map(function (i) { return g([i], r.direct, nm(IO.industries[i].name)); }).concat([g(rest(d1), r.direct, t("sankey.otherDirect")), { name: t("dollar.importedFinal"), v: r.importsFinal, m: [], imp: true }]);
    var c2 = d2.map(function (i) { return g([i], r.indirect, nm(IO.industries[i].name)); }).concat([g(rest(d2), r.indirect, t("sankey.otherIndirect"))]);
    var W = 960, top = 34, gap = 8, maxT = Math.max(A, r.tot.indirect), k = (420 - gap * 9) / maxT, nw = 10, X = [140, 390, 690];
    // RTL: the flow runs right to left. Positions are mirrored; text anchors stay logical (start/end) and follow the svg's direction.
    var R = rtl(), mx = function (x) { return R ? W - x : x; };
    function place(col) { var y = top; col.forEach(function (n) { n.h = Math.max(1, n.v * k); n.y = y; n.so = 0; n.ti = 0; y += n.h + gap; }); }
    c1 = c1.filter(function (n) { return n.v > 1e-9; }); place(c1); place(c2);
    var src = { name: t("sankey.spending"), v: A, h: A * k, y: top, so: 0 }, out = [];
    function ribbon(x0, s0, s1, x1, t0, t1) { x0 = mx(x0); x1 = mx(x1); var xm = (x0 + x1) / 2; return '<path class="x-link" d="M' + x0 + "," + s0 + "C" + xm + "," + s0 + " " + xm + "," + t0 + " " + x1 + "," + t0 + "L" + x1 + "," + t1 + "C" + xm + "," + t1 + " " + xm + "," + s1 + " " + x0 + "," + s1 + 'Z"><title>' + "</title></path>"; }
    c1.forEach(function (n) { out.push(ribbon(X[0] + nw, src.y + src.so, src.y + src.so + n.h, X[1], n.y, n.y + n.h).replace("</title>", esc(n.name) + " " + usd(n.v) + "</title>")); src.so += n.h; });
    c1.forEach(function (a) {
      if (a.imp) return;
      var flows = c2.map(function (b) { var s = 0; a.m.forEach(function (i) { b.m.forEach(function (j) { s += (LI[j][i] - (i === j ? 1 : 0)) * r.direct[i]; }); }); return Math.max(0, s); });
      var ft = sum(flows) || 1;
      flows.forEach(function (f, bi) {
        var b = c2[bi], th = f * k, sh = a.h * f / ft; if (th < 0.05) return;
        out.push(ribbon(X[1] + nw, a.y + a.so, a.y + a.so + sh, X[2], b.y + b.ti, b.y + b.ti + th).replace("</title>", esc(a.name) + " → " + esc(b.name) + " " + usd(f) + "</title>"));
        a.so += sh; b.ti += th;
      });
    });
    var maxY = 0, labels = [];
    function nodes(col, x, anchor, lx, max) {
      var last = -99;
      col.forEach(function (n) {
        out.push('<rect class="x-node' + (n.imp ? " is-imp" : "") + '" x="' + (R ? W - x - nw : x) + '" y="' + n.y.toFixed(1) + '" width="' + nw + '" height="' + n.h.toFixed(1) + '"/>');
        var cy = Math.max(n.y + n.h / 2 - 6, last + 30); last = cy; maxY = Math.max(maxY, cy + 20);
        labels.push('<text x="' + mx(lx) + '" y="' + cy.toFixed(1) + '" text-anchor="' + anchor + '">' + esc(trunc(n.name, max)) + '</text><text class="x-dim" x="' + mx(lx) + '" y="' + (cy + 14).toFixed(1) + '" text-anchor="' + anchor + '">' + usd(n.v) + " · " + pct(n.v / A) + "</text>");
      });
    }
    nodes([src], X[0], "end", X[0] - 8, 20); nodes(c1, X[1], "start", X[1] + nw + 6, 36); nodes(c2, X[2], "start", X[2] + nw + 6, 34);
    var heads = [[t("sankey.spending"), X[0] + nw, "end"], [t("sankey.directHead"), X[1], "start"], [t("sankey.indirectHead"), X[2], "start"]].map(function (h) { return '<text class="x-dim" x="' + mx(h[1]) + '" y="16" text-anchor="' + h[2] + '">' + esc(h[0]) + "</text>"; }).join("");
    var H = Math.max(440, maxY + 10);
    return '<svg class="x-sankey" viewBox="0 0 ' + W + " " + H + '" style="direction:' + L.dir() + '" role="img" aria-label="' + esc(t("sankey.aria", { amount: usd(A), n: c1.length, indirect: usd(r.tot.indirect) })) + '">' + heads + out.join("") + labels.join("") + "</svg>";
  }
  function panelItem(item) {
    var mg = item.margins, rows = "";
    if (mg) rows = '<div class="breakdown"><dl>' + ["producers", "transport", "wholesale", "retail"].map(function (k) { return '<div class="row"><dt>' + esc(t("item.margin." + k)) + "</dt><dd>" + pct(mg[k] || 0) + "</dd></div>"; }).join("") + "</dl></div>";
    var ys = Object.keys(item.y).sort(function (a, b) { return item.y[b] - item.y[a]; }).slice(0, 5).map(function (c) {
      var cm = IO.commodities[cIdx[c]]; return '<div class="x-row"><span>' + (cm ? esc(nm(cm.name)) : bdi(esc(c))) + "</span><b>" + pct(item.y[c]) + "</b></div>";
    }).join("");
    $("x-panel").innerHTML = '<p class="x-sub">' + esc(kindLabel(item.kind)) + "</p><h3>" + nameBi(item.name) + "</h3>" +
      (item.purchasers2023 ? "<p>" + esc(t("item.spent", { amount: bn(item.purchasers2023 / 1000), year: 2023 })) + "</p>" : "") +
      (rows ? '<p class="x-sub">' + esc(t("item.marginsHead")) + "</p>" + rows : "") +
      '<p class="x-sub">' + esc(t("item.commodities")) + '</p><div class="x-rows">' + ys + "</div>";
  }

  /* ---------- Shell: nav, routing, year ---------- */
  var ROUTES = [["overview", "nav.overview", viewOverview], ["consumption", "nav.consumption"], ["industries", "nav.industries"], ["states", "nav.states"], ["trade", "nav.trade"], ["services", "nav.services"], ["dollar", "nav.dollar", viewDollar],
    ["connections", "nav.connections"], ["income", "nav.income"], ["history", "nav.history"], ["methodology", "nav.methodology"]];
  function route() { var h = location.hash.slice(1).split("?")[0]; return ROUTES.filter(function (r) { return r[0] === h; })[0] || ROUTES[0]; }
  function chrome() { // static header and footer text, re-rendered in the current language
    var set = function (id, s) { var e = $(id); if (e) e.textContent = s; };
    document.title = t("app.title");
    set("x-title", t("app.title")); set("x-subtitle", t("app.subtitle")); set("x-year-label", t("app.year")); set("x-foot", t("app.footer"));
    var badge = $("x-badge");
    if (badge) badge.innerHTML = esc(t("app.badge", { date: "\u0001", vintage: "\u0002", ioYear: "\u0003" })).replace("\u0001", bdi("2026-11-30")).replace("\u0002", bdi("2026")).replace("\u0003", bdi("2023"));
    $("theme-btn").setAttribute("aria-label", t("app.theme"));
    $("x-side").setAttribute("aria-label", t("app.sections"));
    var lg = $("x-lang");
    if (lg) {
      lg.setAttribute("aria-label", t("app.language"));
      lg.querySelectorAll("[data-lang]").forEach(function (b) { var on = b.dataset.lang === L.lang; b.setAttribute("aria-pressed", String(on)); b.disabled = on; });
    }
  }
  function render() {
    var r = route(), el = $("x-view");
    if (r[0] !== "dollar" && r[0] !== "consumption") state.back = null;
    chrome();
    Array.prototype.forEach.call(sel.options, function (o) { o.disabled = false; });
    $("x-side").innerHTML = ROUTES.map(function (x) { return '<a href="#' + x[0] + '"' + (x[2] ? "" : ' class="is-soon"') + (x === r ? ' aria-current="page"' : "") + ">" + esc(t(x[1])) + "</a>"; }).join("");
    if (r[2]) return r[2](el);
    el.innerHTML = '<section class="section x-soon"><div class="head"><p class="head__eyebrow">' + esc(t(r[1])) + "</p><h2>" + esc(t("soon.title")) + "</h2></div></section>";
    $("x-panel").innerHTML = '<p class="x-sub">' + esc(t("app.details")) + '</p><p class="fineprint">' + esc(t("soon.panel")) + "</p>";
  }
  var sel = $("x-year"), opts = "";
  for (var y = Y1; y >= Y0; y--) opts += '<option value="' + y + '"' + (y === state.year ? " selected" : "") + ">" + y + "</option>";
  sel.innerHTML = opts;
  sel.addEventListener("change", function () { state.year = +sel.value; render(); });
  window.addEventListener("hashchange", function () { L.syncFromHash(); render(); window.scrollTo(0, 0); });
  if ($("x-lang")) $("x-lang").addEventListener("click", function (e) {
    var b = e.target.closest("[data-lang]");
    if (b && b.dataset.lang !== L.lang) L.setLang(b.dataset.lang);
  });

  /* ---------- Shared helpers for section files (consumption.js, …) ---------- */
  window.EconApp = {
    I18N: L, t: t, term: term, name: nm, nameBi: nameBi, bdi: bdi,
    DATA: DATA, state: state, $: $, esc: esc, num: num, bn: bn, usd: usd, pct: pct, growth: growth, trunc: trunc,
    fold: fold, arName: arName, nameMatch: nameMatch,
    IO: IO, ITEMS: ITEMS, itemById: itemById, matVec: matVec, yVector: yVector, sum: sum, topIdx: topIdx, trace: trace,
    gdp: function (y) { return val(ROOT, y); }, yearSelect: sel, render: render,
    register: function (id, fn) { ROUTES.forEach(function (r) { if (r[0] === id) r[2] = fn; }); render(); }
  };
  render();
})();
