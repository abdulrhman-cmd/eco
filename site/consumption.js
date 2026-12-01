/* American Economy Explorer, build 2: Consumption (NIPA Table 2.4.5U). Uses helpers from app.js (window.EconApp). */
(function () {
  "use strict";
  var E = window.EconApp;
  if (!E) return;
  var $ = E.$, esc = E.esc, bn = E.bn, pct = E.pct, num = E.num, growth = E.growth, trunc = E.trunc, state = E.state, IO = E.IO;
  var t = E.t, nm = E.name, nameBi = E.nameBi, bdi = E.bdi, L = E.I18N;
  function rtl() { return L.isRTL(); }
  // Search helpers shared through EconApp: Arabic official names and the Arabic-tolerant key.
  var arName = E.arName, fold = E.fold;
  var P = E.DATA.pceTree, PY0 = P.years[0], PY1 = P.years[1], byId = {}, kidsOf = {};
  P.nodes.forEach(function (n) { byId[n.id] = n; });
  P.nodes.forEach(function (n) { if (n.parent) (kidsOf[n.parent] = kidsOf[n.parent] || []).push(n); });
  var ROOT_ID = "DPCERC";
  state.pce = state.pce || ROOT_ID;
  state.pceSel = state.pceSel || ROOT_ID;
  state.pceMode = state.pceMode || "nominal";
  var shareChart = null, lastW = 0;

  /* ---------- data helpers ---------- */
  function kids(id) { return kidsOf[id] || []; }
  function v(n, y, real) { var a = real ? n.real : n.v; if (!a) return null; var x = a[y - PY0]; return x == null ? null : x; }
  function g(n, y, real) { var a = v(n, y, real), b = v(n, y - 1, real); return y <= PY0 || a == null || !b ? null : a / b - 1; }
  function path(id) { var out = []; var n = byId[id]; while (n) { out.unshift(n); n = byId[n.parent]; } return out; }
  function shortName(n) { return n.id === "DNPIRC" ? t("pce.shortName.DNPIRC") : nm(n.name); }

  // Hand-written explanations live in i18n.js as "pce.explain.<nodeId>"; the root uses its own id. Returns HTML.
  function explain(n) {
    var k = "pce.explain." + n.id;
    if (Object.prototype.hasOwnProperty.call(L.DICT.en, k)) return esc(t(k));
    return t("pce.explainLine", { line: bdi(esc(n.line)), table: bdi("2.4.5U"), parent: esc(nm(byId[n.parent].name)) });
  }

  /* ---------- bridge items and related industries ---------- */
  var ITEMS = E.ITEMS, PCE_ITEMS = ITEMS.filter(function (i) { return i.kind === "pce"; }), byCode = {};
  PCE_ITEMS.forEach(function (i) { if (i.nipaCode) byCode[i.nipaCode] = i; });
  var F010 = ITEMS.filter(function (i) { return i.id === "F010"; })[0];
  function descItems(id) {
    var out = [];
    (function walk(pid) { kids(pid).forEach(function (c) { if (c.sign < 0) return; if (byCode[c.id]) out.push(byCode[c.id]); else walk(c.id); }); })(id);
    return out;
  }
  function combined(n, list) { // spending-weighted mix of the bridge items below a node
    var key = "AGG_" + n.id, ex = E.itemById(key);
    if (ex) return ex;
    var tot = E.sum(list.map(function (i) { return +i.purchasers2023 || 0; })) || 1, y = {}, m = {};
    list.forEach(function (i) {
      var w = (+i.purchasers2023 || 0) / tot;
      Object.keys(i.y).forEach(function (k) { y[k] = (y[k] || 0) + i.y[k] * w; });
      if (i.margins) Object.keys(i.margins).forEach(function (k) { m[k] = (m[k] || 0) + i.margins[k] * w; });
    });
    var item = { kind: "pce", id: key, nipaCode: n.id, purchasers2023: Math.round(tot), margins: m, y: y };
    // The name follows the current language, so Follow the Dollar lists it in Arabic too.
    Object.defineProperty(item, "name", { enumerable: true, get: function () { return t("pce.combinedName", { name: shortName(n) }); } });
    ITEMS.push(item);
    return item;
  }
  // "how" is plain text in the current language (escape before inserting).
  function bridge(n) {
    if (byCode[n.id]) return { item: byCode[n.id], how: "" };
    if (!n.parent && F010) return { item: F010, how: "" };
    var list = descItems(n.id);
    if (list.length) return { item: combined(n, list), how: t("pce.combinedFrom", { n: num(list.length), year: 2023 }) };
    var a = byId[n.parent];
    while (a) {
      if (byCode[a.id]) return { item: byCode[a.id], how: t("pce.via", { name: nm(a.name) }) };
      if (!a.parent && F010) return { item: F010, how: t("pce.via", { name: nm(a.name) }) };
      a = byId[a.parent];
    }
    return null;
  }
  function related(item) {
    var d = E.matVec(IO.D, E.yVector(item, 1)), tot = E.sum(d) || 1;
    return E.topIdx(d, 5).map(function (i) { return { name: nm(IO.industries[i].name), share: d[i] / tot }; });
  }

  /* ---------- squarified treemap ---------- */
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

  /* ---------- view ---------- */
  function structure(id, y) {
    var node = byId[id], nv = v(node, y), tiles = [], subs = [], negs = [], s = 0;
    kids(id).forEach(function (c, k) {
      var cv = v(c, y);
      if (cv == null) return;
      s += c.sign * cv;
      if (c.sign < 0) subs.push(c);
      else if (cv <= 0) negs.push(c);
      else tiles.push({ node: c, value: cv, color: k });
    });
    var diff = nv == null ? 0 : nv - s, resid = null;
    if (kids(id).length && nv && Math.abs(diff) / Math.abs(nv) > 0.005) resid = diff;
    if (resid != null && resid > 0) tiles.push({ resid: true, value: resid });
    tiles.sort(function (a, b) { return b.value - a.value; });
    return { node: node, value: nv, tiles: tiles, subs: subs, negs: negs, resid: resid, sum: s };
  }
  function treemapSVG(st, y, W) {
    var H = Math.round(Math.max(320, Math.min(560, W * 0.62))), pce = v(byId[ROOT_ID], y);
    var cells = squarify(st.tiles.filter(function (t) { return t.value > 0; }), 0, 0, W, H), ci = 0, R = rtl(), parentName = nm(st.node.name);
    // RTL: mirror the layout so the largest tile sits top-right, and anchor labels at each tile's right edge.
    var anchor = R ? ' direction="rtl" text-anchor="start"' : "";
    var out = cells.map(function (c) {
      var tl = c.d, n = tl.node, cx = R ? W - c.x - c.w : c.x, x = cx.toFixed(1), yy = c.y.toFixed(1), w = Math.max(0, c.w - 2).toFixed(1), h = Math.max(0, c.h - 2).toFixed(1);
      var name = tl.resid ? t("pce.residName") : nm(n.name);
      var share = st.value ? pct(tl.value / st.value) : "";
      var label = share ? t("pce.tileLabel", { name: name, value: bn(tl.value), share: share, parent: parentName }) : t("pce.tileLabelBare", { name: name, value: bn(tl.value) });
      var txt = "", tx = (R ? cx + c.w - 2 - 8 : cx + 8).toFixed(1);
      if (c.w > 64 && c.h > 30) {
        txt += '<text x="' + tx + '" y="' + (c.y + 18).toFixed(1) + '"' + anchor + ">" + esc(trunc(name, Math.max(4, Math.floor((c.w - 14) / 6.6)))) + "</text>";
        if (c.h > 48) txt += '<text class="x-tm__fig" x="' + tx + '" y="' + (c.y + 34).toFixed(1) + '"' + anchor + ">" + esc(bn(tl.value)) + (c.w > 150 && share ? " · " + esc(share) : "") + "</text>";
      }
      if (tl.resid) return '<g class="x-tm__tile is-resid"><title>' + esc(label) + '</title><rect x="' + x + '" y="' + yy + '" width="' + w + '" height="' + h + '" rx="6"/>' + txt + "</g>";
      var col = "var(--chart-" + ((ci++ % 7) + 1) + ")", drill = kids(n.id).length > 0;
      return '<g class="x-tm__tile' + (n.id === state.pceSel ? " is-sel" : "") + '" tabindex="0" role="button" data-tile="' + n.id + '" aria-label="' + esc(t(drill ? "pce.tileOpen" : "pce.tileShow", { label: label })) + '"><title>' + esc(label) + '</title><rect x="' + x + '" y="' + yy + '" width="' + w + '" height="' + h + '" rx="6" style="fill:' + col + '"/>' + txt + "</g>";
    }).join("");
    return '<svg class="x-tm" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="group" aria-label="' + esc(t("pce.treemapLabel", { name: parentName, year: y, value: bn(st.value) })) + '">' + out + "</svg>";
  }
  function crumbs() {
    var p = path(state.pce);
    return '<nav class="x-crumbs" aria-label="' + esc(t("pce.crumbsLabel")) + '"><a href="#overview">' + esc(t("pce.crumbRoot")) + "</a>" + p.map(function (n, i) {
      return '<span aria-hidden="true">›</span>' + (i === p.length - 1 ? '<span aria-current="page">' + nameBi(n.name) + "</span>" : '<button type="button" data-crumb="' + n.id + '">' + esc(nm(n.name)) + "</button>");
    }).join("") + "</nav>";
  }
  function viewConsumption(el) {
    // Restrict the header year to the table's span.
    state.back = null;
    var sel = E.yearSelect;
    Array.prototype.forEach.call(sel.options, function (o) { o.disabled = +o.value < PY0 || +o.value > PY1; });
    if (state.year < PY0 || state.year > PY1) { state.year = Math.min(PY1, Math.max(PY0, state.year)); sel.value = String(state.year); }
    var y = state.year, st = structure(state.pce, y), pce = v(byId[ROOT_ID], y);
    var W = Math.max(280, Math.round(el.clientWidth || 640)); lastW = W;
    var extra = "", nodeName = esc(nm(st.node.name));
    if (st.subs.length) extra += '<div class="x-rows"><p class="x-sub">' + esc(t("pce.subtracted", { name: nm(st.node.name) })) + "</p>" + st.subs.map(function (c) {
      return '<div class="x-row"><b><button type="button" data-tile="' + c.id + '">' + esc(nm(c.name)) + "</button></b><span>" + esc(bn(-Math.abs(v(c, y)))) + "</span></div>";
    }).join("") + "</div>";
    if (st.negs.length) extra += '<div class="x-rows"><p class="x-sub">' + esc(t("pce.negative", { year: y })) + "</p>" + st.negs.map(function (c) {
      return '<div class="x-row"><b><button type="button" data-tile="' + c.id + '">' + esc(nm(c.name)) + "</button></b><span>" + esc(bn(v(c, y))) + "</span></div>";
    }).join("") + "</div>";
    if (st.resid != null && st.resid < 0) extra += '<p class="fineprint">' + esc(t("pce.residOver", { sum: bn(st.sum), diff: bn(-st.resid), name: nm(st.node.name), value: bn(st.value) })) + "</p>";
    else if (st.resid != null) extra += '<p class="fineprint">' + esc(t("pce.residUnder", { value: bn(st.resid), threshold: pct(0.005) })) + "</p>";
    var body = st.tiles.length ? '<div class="x-tm-wrap" id="x-tm">' + treemapSVG(st, y, W) + "</div>" + extra
      : '<p class="fineprint">' + esc(t("pce.noDetail", { name: nm(st.node.name) })) + "</p>";
    el.innerHTML =
      '<section class="section"><div class="head"><p class="head__eyebrow">' + esc(t("pce.eyebrow", { year: y })) + "</p><h2>" + t("pce.heading", { name: nodeName, value: esc(bn(st.value)) }) + "</h2>" +
      '<p class="head__sub">' + esc(st.node.id === ROOT_ID ? t("pce.subRoot") : t("pce.subShare", { pct: pct(st.value / pce) })) + "</p></div>" +
      crumbs() +
      '<div class="x-search"><input class="x-field" id="x-pq" type="search" autocomplete="off" placeholder="' + esc(t("pce.searchPlaceholder", { n: num(364) })) + '" aria-label="' + esc(t("pce.searchLabel")) + '" /><div class="x-results" id="x-pres" role="listbox"></div></div>' +
      body + "</section>" +
      '<section class="section" id="x-share"><div class="head"><h2 id="x-share-h"></h2></div><figure class="chart"><figcaption class="chart__cap" id="x-share-cap"></figcaption><div class="chart__canvas"><canvas id="x-share-c" role="img"></canvas></div></figure></section>' +
      '<p class="fineprint">' + t("pce.source", { table: /2\.4\.5U/.test(P.table) ? t("pce.sourceTable", { t1: bdi("2.4.5U"), t2: bdi("2.4.6U") }) : '<bdi dir="ltr" lang="en">' + esc(P.table) + "</bdi>" }) + "</p>";
    wire(el);
    drawShare();
    panel();
  }
  function select(id, view) {
    if (view) state.pce = view;
    state.pceSel = id;
    viewConsumption($("x-view"));
  }
  function tileAct(id) {
    if (kids(id).length) select(id, id); else select(id);
  }
  function wire(el) {
    el.querySelectorAll("[data-tile]").forEach(function (t) {
      t.addEventListener("click", function () { tileAct(t.dataset.tile); });
      t.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tileAct(t.dataset.tile); } });
    });
    el.querySelectorAll("[data-crumb]").forEach(function (b) { b.addEventListener("click", function () { select(b.dataset.crumb, b.dataset.crumb); }); });
    var q = $("x-pq"), res = $("x-pres");
    q.addEventListener("input", function () {
      var f = fold(q.value.trim());
      if (!f) { res.innerHTML = ""; return; }
      // Match the English name and the Arabic official name, whichever language is shown.
      var hits = P.nodes.filter(function (n) { return fold(n.name).indexOf(f) >= 0 || fold(arName(n.name)).indexOf(f) >= 0; });
      res.innerHTML = hits.slice(0, 12).map(function (n) {
        return '<button type="button" role="option" data-hit="' + n.id + '">' + esc(nm(n.name)) + "<small>" + esc(n.parent ? t("pce.in", { name: nm(byId[n.parent].name) }) : t("pce.topLevel")) + " · " + esc(bn(v(n, state.year))) + "</small></button>";
      }).join("") + (hits.length > 12 ? '<p class="fineprint">' + esc(t("pce.searchMore", { n: num(hits.length - 12) })) + "</p>" : "") + (hits.length ? "" : '<p class="fineprint">' + esc(t("pce.searchNone")) + "</p>");
      res.querySelectorAll("[data-hit]").forEach(function (b) {
        b.addEventListener("click", function () { var n = byId[b.dataset.hit]; select(n.id, n.parent || n.id); });
      });
    });
  }

  /* ---------- share-of-PCE chart ---------- */
  function drawShare() {
    var n = byId[state.pceSel], root = byId[ROOT_ID], pts = [];
    for (var y = PY0; y <= PY1; y++) { var a = v(n, y), b = v(root, y); if (a != null && b) pts.push({ x: y, y: +(a / b * 100).toFixed(3) }); }
    var first = pts[0], last = pts[pts.length - 1];
    var name = nm(n.name), R = rtl();
    $("x-share-h").textContent = n.id === ROOT_ID ? t("pce.shareHeadRoot", { range: L.fmtRange(PY0, PY1) }) : t("pce.shareHead", { name: name, year: PY0 });
    var cap = n.id === ROOT_ID ? t("pce.shareCapRoot", { pct: pct(1, 0) }) :
      first && last ? t("pce.shareCap", { name: name, a: pct(first.y / 100), y0: first.x, b: pct(last.y / 100), y1: last.x }) : name;
    $("x-share-cap").innerHTML = esc(cap) + "<small>" + esc(t("pce.shareUnit")) + "</small>";
    var c = $("x-share-c"); c.setAttribute("aria-label", cap);
    if (shareChart) { shareChart.destroy(); shareChart = null; }
    if (typeof Chart === "undefined") return;
    shareChart = new Chart(c, {
      type: "line",
      data: { datasets: [{ label: t("pce.shareSeries"), data: pts, fill: true, pointRadius: pts.map(function (p) { return p.x === state.year ? 4 : 0; }) }] },
      options: {
        // RTL: time runs right to left (earliest year on the right) and the value axis moves to the right edge.
        scales: {
          x: { type: "linear", min: PY0, max: PY1, reverse: R, title: { display: true, text: t("pce.axisYear") } },
          y: { position: R ? "right" : "left", title: { display: true, text: t("pce.axisShare") }, ticks: { callback: function (val) { return pct(val / 100, Number.isInteger(val) ? 0 : 1); } } }
        },
        plugins: {
          legend: { display: false, rtl: R },
          tooltip: { rtl: R, textDirection: R ? "rtl" : "ltr", callbacks: { title: function (i) { return String(i[0].raw.x); }, label: function (ctx) { return t("pce.shareTip", { pct: pct(ctx.raw.y / 100, 2) }); } } }
        }
      }
    });
  }

  /* ---------- details panel ---------- */
  function history(n, real) {
    var a = real ? n.real : n.v, W = 260, H = 96, pts = [], lo = Infinity, hi = -Infinity;
    if (!a) return '<p class="fineprint">' + esc(t("pce.noReal")) + "</p>";
    a.forEach(function (x) { if (x != null) { lo = Math.min(lo, x); hi = Math.max(hi, x); } });
    if (!isFinite(lo)) return '<p class="fineprint">' + esc(t("pce.noValues")) + "</p>";
    // RTL: mirror the time axis so the earliest year sits on the right.
    var R = rtl(), fx = function (f) { return (R ? W - f * W : f * W).toFixed(1); };
    var span = hi - lo || 1, seg = [], segs = [];
    a.forEach(function (x, i) {
      if (x == null) { if (seg.length) segs.push(seg); seg = []; return; }
      seg.push(fx(i / (PY1 - PY0)) + "," + (H - 4 - (x - lo) / span * (H - 8)).toFixed(1));
    });
    if (seg.length) segs.push(seg);
    var xm = fx((state.year - PY0) / (PY1 - PY0)), cur = a[state.year - PY0];
    var dot = cur == null ? "" : '<circle cx="' + xm + '" cy="' + (H - 4 - (cur - lo) / span * (H - 8)).toFixed(1) + '" r="3.5" fill="var(--text-primary)"/>';
    var firstYear = PY0 + a.findIndex(function (x) { return x != null; });
    var aria = t(real ? "pce.histAriaReal" : "pce.histAriaNominal", { name: nm(n.name), range: L.fmtRange(firstYear, PY1), lo: bn(lo), hi: bn(hi) });
    // The axis row is a flex row, so in RTL its first span (the earliest year) lands on the right, matching the mirrored line.
    return '<svg class="x-hist" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(aria) + '">' +
      '<line x1="' + xm + '" x2="' + xm + '" y1="0" y2="' + H + '" stroke="var(--stroke-primary)"/>' +
      segs.map(function (s) { return '<polyline class="x-spark" points="' + s.join(" ") + '"/>'; }).join("") + dot + "</svg>" +
      '<p class="x-sub x-hist__axis"><span>' + firstYear + "</span><span>" + esc(t(real ? "pce.histReal" : "pce.histNominal", { lo: bn(lo), hi: bn(hi) })) + "</span><span>" + PY1 + "</span></p>";
  }
  function panel() {
    var n = byId[state.pceSel], y = state.year, nv = v(n, y), pce = v(byId[ROOT_ID], y), gdp = E.gdp(y), par = byId[n.parent];
    var hasReal = !!(n.real && n.real.some(function (x) { return x != null; }));
    if (!hasReal) state.pceMode = "nominal";
    var real = state.pceMode === "real";
    var shares = (par ? '<div class="row"><dt>' + esc(t("pce.shareOf", { name: nm(par.name) })) + (n.sign < 0 ? " <small>" + esc(t("pce.subtractedTag")) + "</small>" : "") + "</dt><dd>" + pct(nv / v(par, y)) + "</dd></div>" : "") +
      '<div class="row"><dt>' + esc(t("pce.shareOfPce")) + "</dt><dd>" + pct(nv / pce) + "</dd></div>" +
      '<div class="row"><dt>' + esc(t("pce.shareOfGdp")) + "</dt><dd>" + pct(nv / gdp) + "</dd></div>" +
      '<div class="row"><dt>' + esc(t("pce.changeFrom", { year: y - 1 })) + " <small>" + esc(t("pce.nominalChip")) + "</small></dt><dd>" + growth(g(n, y)) + "</dd></div>" +
      '<div class="row"><dt>' + esc(t("pce.changeFrom", { year: y - 1 })) + " <small>" + esc(t("pce.realChip")) + "</small></dt><dd>" + growth(g(n, y, true)) + "</dd></div>";
    var br = bridge(n), rel = "";
    if (br) {
      rel = '<div class="x-rows" id="x-rel"><p class="x-sub">' + esc(br.how ? t("pce.relHeadHow", { how: br.how }) : t("pce.relHead")) + "</p>" +
        related(br.item).map(function (r) { return '<div class="x-row"><span>' + esc(r.name) + "</span><b>" + pct(r.share) + "</b></div>"; }).join("") +
        '<p class="fineprint">' + t("pce.relNote", { formula: bdi("D·y"), year: 2023, item: esc(nm(br.item.name)) }) + "</p></div>";
    } else rel = '<p class="fineprint" id="x-rel">' + esc(t("pce.noBridge")) + "</p>";
    var amt = num(100), src = t("pce.sourceLine", { table: bdi("2.4.5U"), line: bdi(esc(n.line)), code: bdi(esc(n.id)) }) +
      (n.realCode ? t("pce.sourceReal", { table: bdi("2.4.6U"), code: bdi(esc(n.realCode)) }) : "");
    $("x-panel").innerHTML =
      '<p class="x-sub">' + y + " · " + esc(par ? t("pce.in", { name: nm(par.name) }) : t("nav.consumption")) + "</p><h3>" + nameBi(n.name) + "</h3>" +
      '<div><p class="stat__fig">' + bn(nv) + '</p><p class="x-sub">' + esc(t("pce.finalExp")) + "</p></div>" +
      '<div class="breakdown"><dl>' + shares + "</dl></div>" +
      '<div class="links x-ask"><button class="btn" type="button" data-ask="share">' + esc(t("pce.askShare", { year: PY0 })) + "</button>" +
      '<button class="btn" type="button" data-ask="rel">' + esc(t("pce.askRel")) + "</button>" + (br ? '<button class="btn" type="button" data-ask="dollar">' + esc(t("pce.follow", { amount: amt })) + "</button>" : "") + "</div>" +
      '<div class="x-amounts" role="group" aria-label="' + esc(t("pce.historyGroup")) + '"><button class="btn" type="button" data-mode="nominal" aria-pressed="' + !real + '">' + esc(t("pce.nominal")) + '</button><button class="btn" type="button" data-mode="real" aria-pressed="' + real + '"' + (hasReal ? "" : " disabled") + ">" + esc(t("pce.real")) + "</button></div>" +
      history(n, real) +
      "<p>" + explain(n) + "</p>" +
      '<p class="fineprint">' + src + "</p>" +
      rel +
      (br ? '<div class="links"><button class="btn" type="button" data-ask="dollar">' + esc(t("pce.followHere", { amount: amt })) + "</button></div>" : "");
    var pn = $("x-panel");
    pn.querySelectorAll("[data-mode]").forEach(function (b) { b.addEventListener("click", function () { state.pceMode = b.dataset.mode; panel(); }); });
    pn.querySelectorAll("[data-ask]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.ask;
        if (k === "share") $("x-share").scrollIntoView({ behavior: "smooth", block: "start" });
        else if (k === "rel") $("x-rel").scrollIntoView({ behavior: "smooth", block: "nearest" });
        else follow(n, br.item);
      });
    });
  }
  function follow(n, item) {
    state.item = item.id; state.amount = 100; state.filter = ""; state.back = n.name;
    location.hash = "dollar";
  }

  window.addEventListener("resize", function () {
    if (location.hash !== "#consumption") return;
    var el = $("x-view");
    if (Math.abs((el.clientWidth || 0) - lastW) > 40) viewConsumption(el);
  });
  E.register("consumption", viewConsumption);
})();
