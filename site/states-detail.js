/* States, part 2: state detail (industry treemap, signature industries, GDP by income) and compare mode with notes. Uses E.ST from states.js. */
(function () {
  "use strict";
  var E = window.EconApp; if (!E || !E.ST) return;
  var $ = E.$, esc = E.esc, t = E.t, nm = E.name, nameBi = E.nameBi, bdi = E.bdi, L = E.I18N, state = E.state, ST = E.ST;
  [
    ["st.d.made", "What this economy is made of", "مكوّنات هذا الاقتصاد"],
    ["st.d.madeSub", "GDP by industry, 2025. Select a tile to see what it contains.", "الناتج حسب الصناعة، 2025. اختر مربعًا لعرض مكوّناته."], ["st.d.all", "All industries", "جميع الصناعات"],
    ["st.d.tile", "{name}: {value}, {share} of state GDP", "{name}: {value}، أي {share} من ناتج الولاية"],
    ["st.d.open", "{label}. Open to see its parts.", "{label}. افتحه لعرض مكوّناته."],
    ["st.d.tmAria", "{name}: GDP by industry, 2025", "{name}: الناتج حسب الصناعة، 2025"], ["st.d.vsUs", "US share {u}", "حصة الولايات المتحدة {u}"],
    ["st.d.more", "▲ {pp} pp more concentrated", "▲ أكثر تركّزًا بمقدار {pp} نقطة مئوية"], ["st.d.less", "▼ {pp} pp less concentrated", "▼ أقل تركّزًا بمقدار {pp} نقطة مئوية"],
    ["st.d.unitVa", "Billions of dollars, value added", "بمليارات الدولارات، القيمة المضافة"], ["st.d.sig", "Signature industries", "الصناعات المميِّزة"], ["st.d.lqx", "{x}× the US share", "{x} ضعف حصة الولايات المتحدة"],
    ["st.d.sigRow", "{jobs} jobs · {pay} average pay · {chg} jobs vs 2024", "{jobs} وظيفة · متوسط الأجر {pay} · تغيّر الوظائف عن 2024: {chg}"],
    ["st.d.sigUnit", "Private sectors ranked by location quotient", "القطاعات الخاصة مرتبة حسب حاصل الموقع"], ["st.d.inc", "GDP by income", "الناتج حسب الدخل"], ["st.d.comp", "Compensation of employees", "تعويضات العاملين"], ["st.d.gos", "Gross operating surplus", "إجمالي فائض التشغيل"],
    ["st.d.topi", "Taxes on production and imports less subsidies", "الضرائب على الإنتاج والواردات مطروحًا منها الإعانات"],
    ["st.d.incUnit", "Percent of GDP, current dollars", "نسبة من الناتج بالدولارات الجارية"], ["st.c.title", "Compare states", "مقارنة الولايات"],
    ["st.c.prompt", "Add two to four states to compare them side by side.", "أضف من ولايتين إلى أربع ولايات لمقارنتها جنبًا إلى جنب."], ["st.c.pick", "State", "الولاية"], ["st.c.choose", "Choose a state", "اختر ولاية"], ["st.c.add", "Add selected state", "إضافة الولاية المختارة"], ["st.c.remove", "Remove {name}", "إزالة {name}"],
    ["st.c.full", "Up to four states can be compared.", "يمكن مقارنة أربع ولايات كحد أقصى."],
    ["st.c.cagr", "Real growth {a}–{b}, average per year", "النمو الحقيقي {a}–{b}، المتوسط السنوي"], ["st.c.top", "Top signature industry", "أبرز صناعة مميِّزة"], ["st.c.base", "Base year", "سنة الأساس"], ["st.c.line", "Real GDP indexed to {base} = 100", "الناتج الحقيقي، {base} = 100"],
    ["st.c.lineUnit", "Index of chained 2017 dollars; dashed line is the United States", "مؤشر بالدولارات المتسلسلة لعام 2017؛ الخط المتقطع للولايات المتحدة"],
    ["st.c.lineAria", "Real GDP index, {base} = 100, {a} to {b}: {list}", "مؤشر الناتج الحقيقي، {base} = 100، من {a} إلى {b}: {list}"], ["st.c.bar", "Share of GDP in the eight largest US sectors, 2025", "الحصة من الناتج في أكبر ثمانية قطاعات أمريكية، 2025"],
    ["st.c.barAria", "Grouped bars of 2025 GDP shares by sector for the compared states and the United States", "أعمدة مجمّعة لحصص الناتج لعام 2025 حسب القطاع للولايات المقارنة والولايات المتحدة"], ["st.n.title", "Notes on the state data", "ملاحظات حول بيانات الولايات"], ["st.n.read", "How to read it", "كيفية القراءة"],
    ["st.n.place", "GDP by state is measured where production happens; personal income is measured where residents live.", "يُقاس الناتج حسب الولاية في مكان الإنتاج، بينما يُقاس الدخل الشخصي في مكان إقامة السكان."],
    ["st.n.qcew", "BEA discontinued state employment by industry in September 2024, so sector jobs use BLS QCEW covered employment, which excludes most self-employed workers and will not match BEA job counts.", "أوقف مكتب التحليل الاقتصادي (BEA) نشر التوظيف حسب الصناعة على مستوى الولايات في سبتمبر 2024، لذا تعتمد وظائف القطاعات على التوظيف المشمول في QCEW الصادر عن مكتب إحصاءات العمل (BLS)، وهو يستثني معظم العاملين لحسابهم الخاص ولن يطابق أعداد وظائف BEA."],
    ["st.n.sum", "State GDP sums to slightly less than US GDP because overseas federal activity belongs to no state.", "مجموع نواتج الولايات أقل بقليل من ناتج الولايات المتحدة لأن النشاط الفيدرالي في الخارج لا يُنسب إلى أي ولاية."],
    ["st.n.real", "Real figures are in chained 2017 dollars and are not additive across states or industries.", "الأرقام الحقيقية بالدولارات المتسلسلة لعام 2017، ولا يجوز جمعها عبر الولايات أو الصناعات."], ["st.n.src", "Sources", "المصادر"], ["st.n.rel", "released {d}", "صدر في {d}"]
  ].forEach(function (r) { L.DICT.en[r[0]] = r[1]; L.DICT.ar[r[0]] = r[2]; });

  var Y0 = 1997, Y1 = 2025, COLS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"], chart = null;
  var NODES = (E.DATA.industryTree && E.DATA.industryTree.nodes) || [], byName = {};
  NODES.forEach(function (n) { if (!byName[n.name]) byName[n.name] = n; });
  function D() { return ST.load(); }
  function src(table, y, unit) { return '<p class="fineprint">' + t("st.src", { table: bdi(esc(table)), year: bdi(String(y)), unit: esc(unit) }) + "</p>"; }
  function sub(s) { return '<span class="x-sub">' + s + "</span>"; }
  function indLink(name) { // a name that matches an industryTree node links to the Industries view with that node selected
    var n = byName[name]; return n ? '<a class="link" href="#industries" data-ind="' + esc(n.id) + '">' + esc(nm(name)) + "</a>" : esc(nm(name));
  }
  function goInd(id) {
    var n = NODES.filter(function (x) { return x.id === id; })[0]; if (!n) return;
    var hasKids = NODES.some(function (x) { return x.parent === id; });
    state.indSel = id; state.indView = hasKids ? id : (n.parent || id); location.hash = "industries";
  }
  function wireInd(el) { el.querySelectorAll("[data-ind]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); goInd(a.dataset.ind); }); }); }
  function squarify(items, x, y, w, h) { // same layout as industries.js
    var out = [], rest = items.slice(), total = E.sum(items.map(function (d) { return d.value; })) || 1, scale = (w * h) / total;
    rest.forEach(function (d) { d.area = d.value * scale; });
    function worst(row, side) { var s = E.sum(row.map(function (d) { return d.area; })), mx = 0, mn = Infinity; row.forEach(function (d) { mx = Math.max(mx, d.area); mn = Math.min(mn, d.area); }); return Math.max(side * side * mx / (s * s), (s * s) / (side * side * mn)); }
    function layRow(row) {
      var s = E.sum(row.map(function (d) { return d.area; }));
      if (w >= h) { var cw = s / h, cy = y; row.forEach(function (d) { var hh = d.area / cw; out.push({ d: d, x: x, y: cy, w: cw, h: hh }); cy += hh; }); x += cw; w -= cw; }
      else { var ch = s / w, cx = x; row.forEach(function (d) { var ww = d.area / ch; out.push({ d: d, x: cx, y: y, w: ww, h: ch }); cx += ww; }); y += ch; h -= ch; }
    }
    var row = [];
    while (rest.length) { var side = Math.min(w, h), next = rest[0]; if (!row.length || worst(row.concat([next]), side) <= worst(row, side)) row.push(rest.shift()); else { layRow(row); row = []; } }
    if (row.length) layRow(row);
    return out;
  }
  // Industry lines: children are the following lines one level deeper, until the depth returns to the parent's.
  function kidsOf(i) { var ls = D().lines, d = ls[i].depth, o = []; for (var j = i + 1; j < ls.length && ls[j].depth > d; j++) if (ls[j].depth === d + 1) o.push(j); return o; }
  function tops() { return D().lines.map(function (l, i) { return l.depth === 2 ? i : -1; }).filter(function (i) { return i >= 0; }); }
  function parentOf(i) { var ls = D().lines; for (var j = i - 1; j >= 0; j--) if (ls[j].depth === ls[i].depth - 1) return j; return -1; }
  function iv(s, i) { var v = s.ind && s.ind[String(D().lines[i].line)]; return v == null ? null : v; }
  function total(s) { return s.ind && s.ind["1"] || null; }
  function pp(v) { return E.num(Math.abs(v) * 100, 1); }

  function treemap(k, el) {
    var s = D().states[k], us = D().states.US, ls = D().lines, dr = state.stDrill && state.stDrill.k === k ? state.stDrill.i : -1;
    var list = dr >= 0 ? kidsOf(dr) : tops(), T = total(s), UT = total(us), R = L.isRTL();
    var items = list.map(function (i) { return { i: i, value: iv(s, i) }; }).filter(function (d) { return d.value != null && d.value > 0; }).sort(function (a, b) { return b.value - a.value; });
    var W = Math.max(220, Math.round(el.clientWidth || 250)), H = Math.round(W * 0.85), anchor = R ? ' direction="rtl" text-anchor="start"' : "", ci = 0;
    var tiles = squarify(items, 0, 0, W, H).map(function (c) {
      var i = c.d.i, name = nm(ls[i].name), share = T ? E.pct(c.d.value / T) : "", cx = R ? W - c.x - c.w : c.x, tx = (R ? cx + c.w - 10 : cx + 8).toFixed(1), drill = kidsOf(i).length > 0;
      var label = t("st.d.tile", { name: name, value: E.bn(c.d.value), share: share }), txt = "";
      if (c.w > 64 && c.h > 30) { txt = '<text x="' + tx + '" y="' + (c.y + 18).toFixed(1) + '"' + anchor + ">" + esc(E.trunc(name, Math.max(4, Math.floor((c.w - 14) / 6.6)))) + "</text>"; if (c.h > 48) txt += '<text class="x-tm__fig" x="' + tx + '" y="' + (c.y + 34).toFixed(1) + '"' + anchor + ">" + esc(E.bn(c.d.value)) + (c.w > 120 ? " · " + esc(share) : "") + "</text>"; }
      return '<g class="x-tm__tile"' + (drill ? ' tabindex="0" role="button" data-drill="' + i + '" aria-label="' + esc(t("st.d.open", { label: label })) + '"' : ' style="cursor:default"') + "><title>" + esc(label) + '</title><rect x="' + cx.toFixed(1) + '" y="' + c.y.toFixed(1) + '" width="' + Math.max(0, c.w - 2).toFixed(1) + '" height="' + Math.max(0, c.h - 2).toFixed(1) + '" rx="6" style="fill:var(--chart-' + ((ci++ % 7) + 1) + ')"/>' + txt + "</g>";
    }).join("");
    var path = []; for (var p = dr; p >= 0 && ls[p].depth >= 2; p = parentOf(p)) path.unshift(p);
    var crumbs = '<p class="x-sub">' + ['<button type="button" data-crumb="-1" class="link" style="all:unset;cursor:pointer;text-decoration:underline;min-height:var(--tap);display:inline-flex;align-items:center">' + esc(t("st.d.all")) + "</button>"].concat(path.map(function (i, n) {
      return n === path.length - 1 ? esc(nm(ls[i].name)) : '<button type="button" data-crumb="' + i + '" style="all:unset;cursor:pointer;text-decoration:underline;min-height:var(--tap);display:inline-flex;align-items:center">' + esc(nm(ls[i].name)) + "</button>";
    })).join(" › ") + "</p>";
    var rows = items.map(function (d) {
      var sh = T ? d.value / T : null, u = iv(us, d.i), ush = u != null && UT ? u / UT : null, diff = sh != null && ush != null ? sh - ush : null;
      var cmp = k === "US" || diff == null ? "" : " · " + esc(t("st.d.vsUs", { u: E.pct(ush) })) + " · " + esc(t(diff >= 0 ? "st.d.more" : "st.d.less", { pp: pp(diff) }));
      return '<div class="x-row"><span>' + indLink(ls[d.i].name) + "</span><b>" + E.pct(sh) + "</b>" + sub(esc(E.bn(d.value)) + cmp) + "</div>";
    }).join("");
    return "<h3>" + esc(t("st.d.made")) + '</h3><p class="x-sub">' + esc(t("st.d.madeSub")) + "</p>" + crumbs +
      '<div class="x-tm-wrap"><svg class="x-tm" viewBox="0 0 ' + W + " " + H + '" role="group" aria-label="' + esc(t("st.d.tmAria", { name: k === "US" ? t("st.us") : nm(s.name) })) + '">' + tiles + '</svg></div><div class="x-rows">' + rows + "</div>" + src("SAGDP2", 2025, t("st.d.unitVa"));
  }
  function sig(s) { return ((s.qcew && s.qcew.sectors) || []).filter(function (q) { return q.lq != null && q.naics !== "99"; }).sort(function (a, b) { return b.lq - a.lq; }); }
  function signature(s) {
    var rows = sig(s).slice(0, 5).map(function (q) {
      var name = D().qcewNames[q.naics];
      return '<div class="x-row"><span>' + indLink(name) + "</span><b>" + esc(t("st.d.lqx", { x: E.num(q.lq, 1) })) + "</b>" + sub(esc(t("st.d.sigRow", { jobs: E.num(q.emp), pay: E.usd(q.pay), chg: q.chg == null ? "—" : E.pct(q.chg / 100) }))) + "</div>";
    }).join("");
    return rows ? "<h3>" + esc(t("st.d.sig")) + '</h3><p class="x-sub">' + esc(t("st.d.sigUnit")) + '</p><div class="x-rows">' + rows + "</div>" + src("QCEW", 2025, t("st.u.lq")) : "";
  }
  function income(k) {
    var y = state.stYear || Y1, i = y - Y0, F = ["comp", "gos", "topi"];
    var bar = function (key) {
      var s = D().states[key], g = s.gdp && s.gdp[i], v = F.map(function (f) { var a = s.inc && s.inc[f]; return a && a[i] != null && g ? a[i] / g : null; });
      return '<div style="display:grid;gap:4px;padding:8px 0"><span class="x-sub">' + esc(key === "US" ? t("st.us") : nm(s.name)) + '</span><div style="display:flex;height:12px;border-radius:3px;overflow:hidden;background:var(--fill-primary-on)">' +
        v.map(function (x, j) { return x == null || x <= 0 ? "" : '<span title="' + esc(t("st.d." + F[j]) + ": " + E.pct(x)) + '" style="width:' + (x * 100).toFixed(2) + "%;background:var(--chart-" + (j + 1) + ')"></span>'; }).join("") +
        '</div><span class="x-sub">' + v.map(function (x) { return E.pct(x); }).join(" · ") + "</span></div>";
    };
    var legend = F.map(function (f, j) { return '<span style="display:inline-flex;gap:6px;align-items:center;margin-inline-end:10px"><i style="width:10px;height:10px;border-radius:2px;background:var(--chart-' + (j + 1) + ')"></i>' + esc(t("st.d." + f)) + "</span>"; }).join("");
    return "<h3>" + esc(t("st.d.inc")) + '</h3><p class="x-sub">' + legend + "</p>" + bar(k) + (k !== "US" ? bar("US") : "") + src("SAGDP1", y, t("st.d.incUnit"));
  }
  ST.renderDetail = function (key, el) {
    if (!el) return;
    if (state.stDrill && state.stDrill.k !== key) state.stDrill = null;
    var s = D().states[key], paint = function () {
      el.innerHTML = '<div style="display:grid;gap:14px"><div>' + treemap(key, el) + "</div>" + (key !== "US" ? "<div>" + signature(s) + "</div>" : "") + "<div>" + income(key) + "</div></div>";
      wireInd(el);
      el.querySelectorAll("[data-drill]").forEach(function (g) {
        var go = function () { state.stDrill = { k: key, i: +g.dataset.drill }; paint(); };
        g.addEventListener("click", go); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      el.querySelectorAll("[data-crumb]").forEach(function (b) { b.addEventListener("click", function () { var i = +b.dataset.crumb; state.stDrill = i < 0 ? null : { k: key, i: i }; paint(); }); });
    };
    paint();
    if (ST._below && document.body.contains(ST._below) && ST._cy !== state.stYear) ST.renderBelow(ST._below); // keep compare in step with the year slider
  };

  function idx(s, base) { var b = s.real && s.real[base - Y0]; return (s.real || []).map(function (v) { return v == null || !b ? null : v / b * 100; }); }
  function lineChart(keys, base) {
    var W = 640, H = 260, pl = 44, pr = 14, pt = 12, pb = 28, R = L.isRTL(), sts = D().states;
    var ser = keys.map(function (k, j) { return { k: k, c: COLS[j], v: idx(sts[k], base) }; }).concat([{ k: "US", c: "var(--text-secondary)", v: idx(sts.US, base), dash: true }]);
    var all = []; ser.forEach(function (s) { s.v.forEach(function (v) { if (v != null) all.push(v); }); });
    var lo = Math.min.apply(0, all), hi = Math.max.apply(0, all), raw = (hi - lo) / 4 || 1, mag = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 5, 10].map(function (m) { return m * mag; }).filter(function (m) { return m >= raw; })[0];
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    var X = function (y) { var x = pl + (y - Y0) / (Y1 - Y0) * (W - pl - pr); return R ? W - x : x; }, Yp = function (v) { return pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb); }, g = "";
    for (var v = lo; v <= hi + 1e-9; v += step) g += '<line x1="' + (R ? pr : pl) + '" x2="' + (R ? W - pl : W - pr) + '" y1="' + Yp(v).toFixed(1) + '" y2="' + Yp(v).toFixed(1) + '" stroke="var(--stroke-secondary)"/><text x="' + (R ? W - pl + 6 : pl - 6) + '" y="' + (Yp(v) + 4).toFixed(1) + '" text-anchor="' + (R ? "start" : "end") + '">' + esc(E.num(v)) + "</text>";
    for (var y = Y0; y <= Y1; y += 4) g += '<text x="' + X(y).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + y + "</text>";
    var lines = ser.slice().reverse().map(function (s) { var p = []; s.v.forEach(function (v, i) { if (v != null) p.push(X(Y0 + i).toFixed(1) + "," + Yp(v).toFixed(1)); }); return '<polyline fill="none" stroke="' + s.c + '" stroke-width="' + (s.dash ? 1.5 : 2) + '"' + (s.dash ? ' stroke-dasharray="4 4"' : "") + ' stroke-linejoin="round" points="' + p.join(" ") + '"/>'; }).join("");
    var name = function (k) { return k === "US" ? t("st.us") : nm(sts[k].name); };
    var aria = t("st.c.lineAria", { base: base, a: Y0, b: Y1, list: ser.map(function (s) { return name(s.k) + " " + E.num(s.v[s.v.length - 1]); }).join("; ") });
    var legend = ser.map(function (s) { return '<span style="display:inline-flex;gap:6px;align-items:center;margin-inline-end:12px"><i style="width:14px;border-top:2px ' + (s.dash ? "dashed" : "solid") + " " + s.c + '"></i>' + esc(name(s.k)) + "</span>"; }).join("");
    return '<p class="x-sub">' + legend + '</p><svg dir="ltr" viewBox="0 0 ' + W + " " + H + '" style="width:100%;height:auto;display:block;font:var(--type-caption);fill:var(--text-secondary)" role="img" aria-label="' + esc(aria) + '"><g>' + g + "</g>" + lines + "</svg>";
  }
  function card(k, y, base) {
    var s = D().states[k], M = ST.M, a = s.real && s.real[base - Y0], b = s.real && s.real[y - Y0], cagr = a && b && y > base ? Math.pow(b / a, 1 / (y - base)) - 1 : null, top = sig(s)[0];
    var row = function (l, v) { return '<div class="x-row"><span>' + esc(l) + "</span><b>" + (v == null || v === "" ? esc(t("st.na")) : v) + "</b></div>"; }, f = function (v, fn) { return v == null ? null : fn(v); };
    return "<div><h3>" + nameBi(s.name) + '</h3><div class="x-rows">' + row(t("st.p.gdp") + " · " + y, f(M.gdp.f(s, y), E.bn)) + row(t("st.c.cagr", { a: base, b: y }), f(cagr, function (v) { return E.pct(v); })) +
      row(t("st.p.pcpi"), f(M.pcpi.f(s, y), E.usd)) + row(t("st.p.gdppc"), f(M.gdppc.f(s, y), E.usd)) + row(t("st.p.jobs"), f(M.jobs.f(s, y), function (v) { return E.num(v); })) +
      row(t("st.p.qPay"), f(s.qcew && s.qcew.pay, E.usd)) + row(t("st.c.top"), top ? indLink(D().qcewNames[top.naics]) + " · " + esc(t("st.d.lqx", { x: E.num(top.lq, 1) })) : null) + "</div></div>";
  }
  function barChart(keys) {
    var sts = D().states, us = sts.US, ls = D().lines, top8 = tops().filter(function (i) { return iv(us, i) != null; }).sort(function (a, b) { return iv(us, b) - iv(us, a); }).slice(0, 8), R = L.isRTL();
    var ds = keys.concat("US").map(function (k, j) { var s = sts[k], T = total(s); return { label: k === "US" ? t("st.us") : nm(s.name), backgroundColor: k === "US" ? "var(--chart-muted)" : COLS[j], data: top8.map(function (i) { var v = iv(s, i); return v == null || !T ? null : +(v / T * 100).toFixed(2); }) }; });
    if (chart) { chart.destroy(); chart = null; }
    chart = new Chart($("x-st-cbar"), { type: "bar", data: { labels: top8.map(function (i) { return E.trunc(nm(ls[i].name), 28); }), datasets: ds },
      options: { indexAxis: "y", scales: { x: { reverse: R, ticks: { callback: function (v) { return E.pct(v / 100, 0); } } }, y: { position: R ? "right" : "left" } },
        plugins: { legend: { rtl: R }, tooltip: { rtl: R, callbacks: { label: function (c) { return c.dataset.label + ": " + E.pct(c.raw / 100); } } } } } });
  }
  ST.renderBelow = function (el) {
    if (!el) return;
    ST._below = el; ST._cy = state.stYear;
    var sts = D().states, keys = ST.keys, y = state.stYear || Y1, lang = L.lang === "ar" ? "ar" : "en";
    if (!Array.isArray(state.stCmp)) state.stCmp = [];
    state.stCmp = state.stCmp.filter(function (k) { return sts[k]; });
    if (!state.stBase || state.stBase < Y0 || state.stBase >= Y1) state.stBase = Y0;
    var cmp = state.stCmp, base = state.stBase, full = cmp.length >= 4, def = state.stSel && state.stSel !== "US" && cmp.indexOf(state.stSel) < 0 ? state.stSel : "";
    var opts = keys.filter(function (k) { return cmp.indexOf(k) < 0; }).map(function (k) { return { k: k, n: nm(sts[k].name) }; }).sort(function (a, b) { return a.n.localeCompare(b.n, lang); })
      .map(function (o) { return '<option value="' + o.k + '"' + (o.k === def ? " selected" : "") + ">" + esc(o.n) + "</option>"; }).join("");
    var chips = cmp.map(function (k, j) { return '<button type="button" class="chip" data-rm="' + k + '" aria-label="' + esc(t("st.c.remove", { name: nm(sts[k].name) })) + '" style="min-height:var(--tap);cursor:pointer;border-color:' + COLS[j] + '">' + esc(nm(sts[k].name)) + " ×</button>"; }).join(" ");
    var html = '<div class="head" style="margin-top:40px"><h2>' + esc(t("st.c.title")) + "</h2>" + (cmp.length < 2 ? '<p class="head__sub">' + esc(t("st.c.prompt")) + "</p>" : "") + "</div>" +
      (chips ? "<p>" + chips + "</p>" : "") +
      '<div class="x-st-ctl"><label>' + esc(t("st.c.pick")) + ' <select class="x-field" id="x-st-cpick"' + (full ? " disabled" : "") + '><option value="">' + esc(t("st.c.choose")) + "</option>" + opts + '</select></label><button class="btn" type="button" id="x-st-cadd"' + (full ? " disabled" : "") + ">" + esc(t("st.c.add")) + "</button></div>" +
      (full ? '<p class="fineprint">' + esc(t("st.c.full")) + "</p>" : "");
    if (cmp.length >= 2) {
      var yrs = ""; for (var b = Y0; b < Y1; b++) yrs += '<option value="' + b + '"' + (b === base ? " selected" : "") + ">" + b + "</option>";
      html += '<div class="cards">' + cmp.map(function (k) { return card(k, y, base); }).join("") + "</div>" + src("SAGDP2 · SAGDP9 · SAINC1 · SAINC4 · QCEW", y, t("st.u.gdp")) +
        '<div class="x-st-ctl" style="margin-top:24px"><label>' + esc(t("st.c.base")) + ' <select class="x-field" id="x-st-cbase">' + yrs + "</select></label></div>" +
        '<figure class="chart"><figcaption class="chart__cap">' + esc(t("st.c.line", { base: base })) + "<small>" + esc(t("st.c.lineUnit")) + " · SAGDP9</small></figcaption>" + lineChart(cmp, base) + "</figure>" +
        '<figure class="chart"><figcaption class="chart__cap">' + esc(t("st.c.bar")) + "<small>" + esc(t("st.u.share")) + ' · SAGDP2</small></figcaption><div class="chart__canvas chart__canvas--tall"><canvas id="x-st-cbar" role="img" aria-label="' + esc(t("st.c.barAria")) + '"></canvas></div></figure>';
    }
    html += notes();
    el.innerHTML = html;
    var rerender = function () { ST.renderBelow(el); };
    el.querySelectorAll("[data-rm]").forEach(function (b) { b.addEventListener("click", function () { state.stCmp = cmp.filter(function (k) { return k !== b.dataset.rm; }); rerender(); }); });
    var add = $("x-st-cadd"); if (add) add.addEventListener("click", function () { var v = $("x-st-cpick").value; if (v && cmp.length < 4 && cmp.indexOf(v) < 0) { state.stCmp = cmp.concat(v); rerender(); } });
    var bs = $("x-st-cbase"); if (bs) bs.addEventListener("change", function (e) { state.stBase = +e.target.value; rerender(); });
    wireInd(el);
    if (cmp.length >= 2 && window.Chart) barChart(cmp);
  };
  function notes() {
    var srcs = (D().meta.sources || []).map(function (s) {
      return '<li><span lang="en" dir="ltr">' + esc(s.org) + " · " + esc(s.dataset) + "</span>" + (s.released ? " · " + esc(/^\d/.test(s.released) ? t("st.n.rel", { d: s.released }) : s.released) : "") +
        (s.url ? ' · <a class="link" href="' + esc(s.url) + '" target="_blank" rel="noopener" dir="ltr">' + esc(String(s.url).replace(/^https?:\/\//, "").split("/")[0]) + "</a>" : "") + "</li>";
    }).join("");
    return '<div class="head" style="margin-top:40px"><h2>' + esc(t("st.n.title")) + '</h2></div><div class="cards"><div><h3>' + esc(t("st.n.read")) + "</h3><ul>" +
      ["place", "qcew", "sum", "real"].map(function (k) { return "<li>" + esc(t("st.n." + k)) + "</li>"; }).join("") + "</ul></div><div><h3>" + esc(t("st.n.src")) + "</h3><ul>" + srcs + "</ul></div></div>";
  }
  // Methodology lists E.DATA.meta.sources; add the state sources once.
  try {
    var ms = E.DATA.meta && E.DATA.meta.sources;
    if (ms) (D().meta.sources || []).forEach(function (s) { if (!ms.some(function (m) { return m.id === s.id && m.org === s.org; })) ms.push(s); });
  } catch (e) { /* the state data block is missing; methodology keeps its own list */ }
})();
