/* Industry Connections: suppliers, customers and requirements, BEA input-output 2023. Uses helpers from app.js (window.EconApp). */
(function () {
  "use strict";
  var E = window.EconApp; if (!E) return;
  var $ = E.$, esc = E.esc, bn = E.bn, pct = E.pct, num = E.num, IO = E.IO, state = E.state;
  var t = E.t, nm = E.name, nameBi = E.nameBi, bdi = E.bdi, L = E.I18N;
  function rtl() { return L.isRTL(); }
  // A technical term used as a label: in Arabic the English follows in parentheses; in English it is capitalized.
  function term(k) { var s = E.term(k); return rtl() ? s : s.charAt(0).toUpperCase() + s.slice(1); }
  // Mid-sentence names: lower case in English (as before), the official Arabic name otherwise.
  function lc(s) { return L.lang === "en" ? s.toLowerCase() : nm(s); }
  var INDS = IO.industries, COMS = IO.commodities, NI = INDS.length, NC = COMS.length, IO_YEAR = 2023;
  var iIdx = {}; INDS.forEach(function (d, i) { iIdx[d.code] = i; });
  if (!state.ioTab) state.ioTab = "sup";

  function tabs() {
    return [["sup", t("conn.tab.sup")], ["cus", t("conn.tab.cus")], ["dir", term("directRequirements")], ["tot", term("totalRequirements")], ["net", t("conn.tab.net")], ["dep", t("conn.tab.dep")]];
  }
  function sel() { var j = iIdx[state.ioCode]; if (j == null) { state.ioCode = "722"; j = iIdx["722"]; } return j == null ? 0 : j; }
  function mainCom(j) { var r = IO.D[j], b = 0; for (var c = 1; c < NC; c++) if (r[c] > r[b]) b = c; return b; }
  // kind: "published" or "modeled"; detail is plain text.
  function badge(kind, detail) { return '<p><span class="x-badge">' + esc(t("conn." + kind)) + " · " + esc(detail) + "</span></p>"; }
  function short(s, n) { return E.trunc ? E.trunc(s, n) : s; }

  /* rows: [{name, v, val, sub, code}], name and sub plain text, val HTML. Horizontal bars, industry names clickable.
     Bars are placed with inset-inline-start, so they grow from the inline start and mirror in RTL. */
  function bars(rows) {
    var max = rows.reduce(function (m, r) { return Math.max(m, r.v); }, 0) || 1;
    return '<div class="x-bars">' + rows.map(function (r) {
      var w = Math.max(0, r.v / max * 100), tag = r.code != null ? "button" : "div";
      var attrs = r.code != null ? ' type="button" data-ind="' + esc(r.code) + '" aria-label="' + esc(t("conn.select", { name: r.name })) + '"' : ' style="cursor:default"';
      return "<" + tag + ' class="x-bar"' + attrs + '><span' + (r.code != null ? ' style="text-decoration:underline;text-underline-offset:3px"' : "") + ">" + esc(r.name) +
        '</span><span class="x-bar__track" style="--zero:0%"><span class="x-bar__fill" style="inset-inline-start:0;width:' + w.toFixed(2) + '%"></span></span><span class="x-bar__val">' +
        r.val + (r.sub ? "<small>" + esc(r.sub) + "</small>" : "") + "</span></" + tag + ">";
    }).join("") + "</div>";
  }
  function indRow(k, v, val, sub) { return { name: nm(INDS[k].name), v: v, val: val, sub: sub, code: INDS[k].code }; }
  function cents(v) { return t("conn.cents", { n: num(v * 100, v * 100 >= 10 ? 1 : 2) }); }

  function tabSup(j) {
    var col = IO.U.map(function (r) { return r[j]; }), tot = E.sum(col.filter(function (v) { return v > 0; })) || 1;
    var rows = E.topIdx(col, 12).filter(function (c) { return col[c] > 0; }).map(function (c) {
      var k = iIdx[COMS[c].code];
      return { name: nm(COMS[c].name), v: col[c], val: bn(col[c] / 1000), sub: t("conn.ofPurchases", { pct: pct(col[c] / tot) }), code: k != null ? COMS[c].code : null };
    });
    return "<h2>" + esc(t("conn.supHead", { name: nm(INDS[j].name) })) + "</h2>" + badge("published", t("conn.badgeSup", { useTable: E.term("useTable"), year: IO_YEAR })) + bars(rows) +
      '<p class="fineprint">' + esc(t("conn.supNote", { value: bn(tot / 1000) })) + "</p>";
  }
  function tabCus(j, c) {
    var all = [];
    for (var k = 0; k < NI; k++) if (IO.U[c][k] > 0) all.push({ v: IO.U[c][k], k: k });
    (IO.FD[c] || []).forEach(function (v, f) { if (v > 0) all.push({ v: v, f: f }); });
    var tot = E.sum(all.map(function (a) { return a.v; })) || 1;
    all.sort(function (a, b) { return b.v - a.v; });
    var rows = all.slice(0, 12).map(function (a) {
      var val = bn(a.v / 1000), sub = t("conn.ofUse", { pct: pct(a.v / tot) });
      return a.k != null ? indRow(a.k, a.v, val, sub) : { name: t("conn.fdName", { name: nm(IO.fdNames[a.f]) }), v: a.v, val: val, sub: sub, code: null };
    });
    return "<h2>" + esc(t("conn.cusHead", { name: lc(COMS[c].name) })) + "</h2>" + badge("published", t("conn.badgeCus", { useTable: E.term("useTable"), year: IO_YEAR })) + bars(rows) +
      '<p class="fineprint">' + esc(t("conn.cusNote", { value: bn(tot / 1000) })) + "</p>";
  }
  function tabDir(j) {
    var col = IO.Aii.map(function (r) { return r[j]; });
    var rows = E.topIdx(col, 12).filter(function (k) { return col[k] > 0; }).map(function (k) { return indRow(k, col[k], cents(col[k]), t("conn.perOutput")); });
    return "<h2>" + esc(t("conn.dirHead", { name: lc(INDS[j].name) })) + "</h2>" + badge("modeled", t("conn.badgeDir", { dr: E.term("directRequirements") })) + bars(rows) +
      '<p class="fineprint">' + esc(t("conn.dirNote", { value: cents(E.sum(col)) })) + "</p>";
  }
  function tabTot(j, c) {
    var col = IO.TRd.map(function (r) { return r[c]; });
    var rows = E.topIdx(col, 12).filter(function (k) { return col[k] > 0; }).map(function (k) { return indRow(k, col[k], E.usd(col[k]), t("conn.perFinal")); });
    return "<h2>" + esc(t("conn.totHead", { name: lc(COMS[c].name) })) + "</h2>" + badge("modeled", t("conn.badgeTot", { tr: E.term("totalRequirements") })) + bars(rows) +
      '<p class="fineprint">' + esc(t("conn.totNote", { value: E.usd(E.sum(col)) })) + "</p>";
  }
  function tabDep(j) {
    var row = IO.Aii[j].slice(); row[j] = -1;
    var from = short(nm(INDS[j].name), 28);
    var rows = E.topIdx(row, 10).filter(function (k) { return row[k] > 0; }).map(function (k) { return indRow(k, row[k], pct(row[k]), t("conn.boughtFrom", { name: from })); });
    return "<h2>" + esc(t("conn.depHead", { name: lc(INDS[j].name) })) + "</h2>" + badge("modeled", t("conn.badgeDir", { dr: E.term("directRequirements") })) + bars(rows) +
      '<p class="fineprint">' + esc(t("conn.depNote")) + "</p>";
  }
  function tabNet(j) {
    var oj = INDS[j].output, sup = [], cus = [];
    for (var k = 0; k < NI; k++) if (k !== j) { sup.push(IO.Aii[k][j] * oj); cus.push(IO.Aii[j][k] * INDS[k].output); } else { sup.push(-1); cus.push(-1); }
    var SL = E.topIdx(sup, 8).filter(function (k) { return sup[k] > 0; }), CL = E.topIdx(cus, 8).filter(function (k) { return cus[k] > 0; });
    var max = Math.max.apply(null, SL.map(function (k) { return sup[k]; }).concat(CL.map(function (k) { return cus[k]; }), [1]));
    var W = 820, H = 440, cx = 410, cy = 220, xl = 210, xr = 610, edges = "", nodes = "";
    // RTL: suppliers on the right, customers on the left. Positions are mirrored; text anchors stay logical
    // (start/end) and follow the svg's direction, so labels still sit on the outer side of each node.
    var R = rtl(), M = function (x) { return R ? W - x : x; };
    function side(list, vals, x0, sup) {
      var n = list.length, step = n > 1 ? (H - 80) / (n - 1) : 0, x = M(x0), lx = M(sup ? x0 - 12 : x0 + 12), anchor = sup ? "end" : "start";
      list.forEach(function (k, i) {
        var y = n > 1 ? 50 + i * step : cy, sw = (1 + 13 * vals[k] / max).toFixed(1), xm = (x + cx) / 2, name = nm(INDS[k].name), col = "var(--chart-" + (sup ? 1 : 2) + ")";
        edges += '<path d="M' + x + "," + y.toFixed(1) + "C" + xm + "," + y.toFixed(1) + " " + xm + "," + cy + " " + cx + "," + cy + '" style="fill:none;stroke:' + col + ";stroke-width:" + sw + ';opacity:.6"><title>' + esc(name) + " " + esc(bn(vals[k] / 1000)) + "</title></path>";
        nodes += '<g data-ind="' + esc(INDS[k].code) + '" tabindex="0" role="button" aria-label="' + esc(t("conn.select", { name: name })) + '" style="cursor:pointer"><circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="7" style="fill:' + col + '"/>' +
          '<text x="' + lx + '" y="' + (y - 1).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(short(name, 28)) + '</text><text class="x-dim" x="' + lx + '" y="' + (y + 13).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(bn(vals[k] / 1000)) + "</text></g>";
      });
    }
    side(SL, sup, xl, true); side(CL, cus, xr, false);
    var heads = '<text class="x-dim" x="' + M(xl) + '" y="18" text-anchor="end">' + esc(t("conn.netSup")) + '</text><text class="x-dim" x="' + M(xr) + '" y="18" text-anchor="start">' + esc(t("conn.netCus")) + "</text>";
    var center = '<circle cx="' + cx + '" cy="' + cy + '" r="14" style="fill:var(--fill-primary)"/><text x="' + cx + '" y="' + (cy + 32) + '" text-anchor="middle">' + esc(short(nm(INDS[j].name), 30)) + "</text>";
    return "<h2>" + esc(t("conn.netHead", { name: lc(INDS[j].name) })) + "</h2>" + badge("modeled", t("conn.badgeNet", { dr: E.term("directRequirements"), year: IO_YEAR })) +
      '<svg class="x-sankey" viewBox="0 0 ' + W + " " + H + '" style="direction:' + L.dir() + '" role="img" aria-label="' + esc(t("conn.netAria", { name: nm(INDS[j].name) })) + '">' + heads + edges + center + nodes + "</svg>" +
      '<p class="fineprint">' + esc(t("conn.netNote", { n: num(8), year: IO_YEAR })) + "</p>";
  }

  function view(el) {
    var j = sel(), d = INDS[j], c = mainCom(j);
    // Picker sorted by the name in the displayed language.
    var opts = INDS.map(function (x, i) { return { i: i, name: nm(x.name) }; }).sort(function (a, b) { return a.name.localeCompare(b.name, L.lang); })
      .map(function (o) { return '<option value="' + esc(INDS[o.i].code) + '"' + (o.i === j ? " selected" : "") + ">" + esc(o.name) + "</option>"; }).join("");
    var stat = function (f, l) { return '<div class="stat"><span class="stat__fig">' + f + '</span><span class="stat__label">' + esc(l) + "</span></div>"; };
    var tabBtns = tabs().map(function (x) { return '<button class="btn" type="button" data-tab="' + x[0] + '" aria-pressed="' + (state.ioTab === x[0]) + '">' + esc(x[1]) + "</button>"; }).join("");
    var body = { sup: tabSup, cus: tabCus, dir: tabDir, tot: tabTot, net: tabNet, dep: tabDep }[state.ioTab](j, c);
    el.innerHTML =
      '<section class="section"><div class="head"><p class="head__eyebrow">' + esc(t("conn.eyebrow", { year: IO_YEAR })) + "</p><h2>" + nameBi(d.name) + "</h2></div>" +
      '<div class="x-controls"><select class="x-field" id="x-io" aria-label="' + esc(t("conn.industry")) + '">' + opts + "</select></div>" +
      '<section class="stats">' + stat(bn(d.output / 1000), term("grossOutput")) + stat(bn(d.va / 1000), term("valueAdded")) + stat(pct(d.vaShare), t("conn.vaShare")) +
      stat(pct(d.compShare), t("conn.compShare")) + stat(pct(d.importedInputShare), t("conn.importShare")) + "</section></section>" +
      '<section class="section"><div class="x-amounts" role="group" aria-label="' + esc(t("conn.view")) + '">' + tabBtns + '</div></section><section class="section" id="x-io-body">' + body + "</section>";
    $("x-io").addEventListener("change", function () { pick(this.value, el); });
    el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { state.ioTab = b.dataset.tab; view(el); }); });
    el.querySelectorAll("[data-ind]").forEach(function (b) {
      b.addEventListener("click", function () { pick(b.getAttribute("data-ind"), el); });
      b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(b.getAttribute("data-ind"), el); } });
    });
    panel(j, c);
  }
  function pick(code, el) { if (iIdx[code] == null) return; state.ioCode = code; view(el); window.scrollTo(0, 0); }

  function panel(j, c) {
    var com = COMS[c], item = E.ITEMS.filter(function (i) { return i.id === "C_" + com.code; })[0];
    $("x-panel").innerHTML = '<p class="x-sub">' + esc(t("nav.connections")) + " · " + bdi(esc(INDS[j].code)) + "</p><h3>" + nameBi(INDS[j].name) + "</h3>" +
      "<p>" + esc(t("conn.mainProduct", { name: nm(com.name), pct: pct(IO.D[j][c]) })) + "</p>" +
      "<p><b>" + esc(t("conn.pubLead")) + "</b> " + esc(t("conn.pubText", { year: IO_YEAR, useTable: E.term("useTable") })) + "</p>" +
      "<p><b>" + esc(t("conn.modLead")) + "</b> " + esc(t("conn.modText", { year: IO_YEAR })) + "</p>" +
      '<div class="links">' + (item ? '<a class="btn" href="#dollar" data-io-act="dollar">' + esc(t("conn.follow", { amount: num(100) })) + "</a>" : "") +
      '<a class="btn" href="#industries">' + esc(t("conn.openTree")) + "</a></div>";
    var a = $("x-panel").querySelector("[data-io-act]");
    if (a) a.addEventListener("click", function (e) { e.preventDefault(); state.item = item.id; state.amount = 100; state.filter = ""; state.back = null; location.hash = "dollar"; });
  }

  E.register("connections", view);
})();
