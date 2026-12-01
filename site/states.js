/* States, part 1: choropleth map, rank strip and state panel (BEA SAGDP/SAINC, BLS QCEW). Data is parsed on first visit.
   Exposes E.ST = {data, M (metrics), val, ranks, …}; part 2 can add E.ST.renderDetail(key, el) and E.ST.renderBelow(el). */
(function () {
  "use strict";
  var E = window.EconApp; if (!E) return;
  var $ = E.$, esc = E.esc, t = E.t, nm = E.name, nameBi = E.nameBi, bdi = E.bdi, L = E.I18N, state = E.state;
  [
    ["st.eyebrow", "States · {year}", "الولايات · {year}"],
    ["st.title", "How the 50 states and DC compare.", "مقارنة الولايات الخمسين ومقاطعة كولومبيا."],
    ["st.sub", "Pick a measure and a year. Hover a state for its value and rank; select it for details.", "اختر مقياسًا وسنة. مرّر المؤشر فوق ولاية لعرض قيمتها وترتيبها، واخترها لعرض التفاصيل."],
    ["st.m.gdp", "GDP", "الناتج المحلي الإجمالي"],
    ["st.m.growth", "Real GDP growth", "نمو الناتج الحقيقي"],
    ["st.m.gdppc", "GDP per resident", "الناتج لكل مقيم"],
    ["st.m.pcpi", "Per-capita personal income", "نصيب الفرد من الدخل الشخصي"],
    ["st.m.jobs", "Jobs", "الوظائف"],
    ["st.m.share", "Industry share of GDP", "حصة الصناعة من الناتج"],
    ["st.m.lq", "Specialization", "التخصص"],
    ["st.u.gdp", "Current dollars, billions", "بمليارات الدولارات الجارية"],
    ["st.u.growth", "Percent change from prior year, chained 2017 dollars", "نسبة التغير عن السنة السابقة، بالدولارات المتسلسلة لعام 2017"],
    ["st.u.gdppc", "Dollars; computed as GDP ÷ population", "بالدولار؛ محسوب بقسمة الناتج على عدد السكان"],
    ["st.u.pcpi", "Dollars", "بالدولار"],
    ["st.u.pop", "Persons", "نسمة"],
    ["st.u.jobs", "Full- and part-time jobs", "الوظائف بدوام كامل وجزئي"],
    ["st.u.share", "Percent of the state's GDP, current dollars", "نسبة من ناتج الولاية بالدولارات الجارية"],
    ["st.u.lq", "Location quotient: share of the state's private jobs vs the US share (1.0 = same)", "حاصل الموقع: حصة القطاع من وظائف الولاية الخاصة مقارنةً بحصته على مستوى الولايات المتحدة (1.0 = متساوية)"],
    ["st.computed", "computed", "محسوب"],
    ["st.lqYear", "Specialization uses QCEW 2025 annual averages, so the year is fixed at 2025.", "يعتمد التخصص على متوسطات QCEW السنوية لعام 2025، لذا فالسنة مثبّتة على 2025."],
    ["st.sector", "Sector", "القطاع"],
    ["st.year", "Year", "السنة"],
    ["st.play", "Play", "تشغيل"],
    ["st.pause", "Pause", "إيقاف"],
    ["st.mapAria", "Map of the states colored by {metric}, {year}", "خريطة الولايات ملوّنة حسب {metric}، {year}"],
    ["st.na", "not published", "غير منشور"],
    ["st.rank", "rank {r} of 51", "المرتبة {r} من 51"],
    ["st.rankTitle", "All 51 ranked by {metric}, {year}.", "ترتيب الولايات الـ51 حسب {metric}، {year}."],
    ["st.legend", "Quintiles of the 51 values", "الشرائح الخمسية للقيم الـ51"],
    ["st.us", "United States", "الولايات المتحدة"],
    ["st.showUs", "Back to the United States", "العودة إلى الولايات المتحدة"],
    ["st.region", "BEA region: {r}", "إقليم BEA: {r}"],
    ["st.p.gdp", "GDP", "الناتج المحلي الإجمالي"],
    ["st.p.growth", "Real GDP growth", "نمو الناتج الحقيقي"],
    ["st.p.share", "Share of US GDP", "الحصة من ناتج الولايات المتحدة"],
    ["st.p.pop", "Population", "عدد السكان"],
    ["st.p.gdppc", "GDP per resident (computed)", "الناتج لكل مقيم (محسوب)"],
    ["st.p.pcpi", "Per-capita personal income", "نصيب الفرد من الدخل الشخصي"],
    ["st.p.vsUs", "{pct} of the US level", "{pct} من مستوى الولايات المتحدة"],
    ["st.p.jobs", "Jobs", "الوظائف"],
    ["st.p.qJobs", "QCEW covered jobs, 2025", "الوظائف المشمولة في QCEW، 2025"],
    ["st.p.qPay", "QCEW average annual pay, 2025", "متوسط الأجر السنوي في QCEW، 2025"],
    ["st.src", "{table} · {year} · {unit}", "{table} · {year} · {unit}"],
    ["st.spark", "Real GDP, 1997 = 100: {name} vs United States", "الناتج الحقيقي، 1997 = 100: {name} مقارنةً بالولايات المتحدة"],
    ["st.sparkAria", "Real GDP index from 1997 to 2025. {name}: {a}; United States: {b} in 2025.", "مؤشر الناتج الحقيقي من 1997 إلى 2025. {name}: {a}؛ الولايات المتحدة: {b} في 2025."]
  ].forEach(function (r) { L.DICT.en[r[0]] = r[1]; L.DICT.ar[r[0]] = r[2]; });

  var ST = E.ST = E.ST || {}, D = null, KEYS = [], Y0 = 1997, Y1 = 2025, P0 = 1929, timer = null;
  function load() {
    if (D) return D;
    D = ST.data = JSON.parse($("states-data").textContent);
    KEYS = ST.keys = Object.keys(D.states).filter(function (k) { return k !== "US" && D.states[k].path; });
    ST.sectors = D.lines.filter(function (l) { return l.depth === 2; });
    ST.qcew = Object.keys(D.qcewNames);
    if (!state.stSec) state.stSec = String(ST.sectors[0].line);
    if (!state.stQ) state.stQ = ST.qcew[0];
    return D;
  }
  function at(a, y, base) { var v = a ? a[y - base] : null; return v == null ? null : v; }
  function div(a, b) { return a == null || b == null || !b ? null : a / b; }
  var M = ST.M = {
    gdp: { src: "SAGDP2", f: function (s, y) { return at(s.gdp, y, Y0); }, fmt: E.bn },
    growth: { src: "SAGDP9", f: function (s, y) { var a = at(s.real, y, Y0), b = at(s.real, y - 1, Y0); return a == null || b == null ? null : a / b - 1; }, fmt: function (v) { return E.pct(v); } },
    gdppc: { src: "SAGDP2 ÷ SAINC1", f: function (s, y) { var g = at(s.gdp, y, Y0); return div(g == null ? null : g * 1e9, at(s.pop, y, P0)); }, fmt: E.usd, computed: true },
    pcpi: { src: "SAINC1", f: function (s, y) { return at(s.pcpi, y, P0); }, fmt: E.usd },
    jobs: { src: "SAINC4", f: function (s, y) { return at(s.jobs && s.jobs.total, y, Y0); }, fmt: function (v) { return E.num(v); } },
    share: { src: "SAGDP2", f: function (s, y) { return div(at(s.sec && s.sec[state.stSec], y, Y0), at(s.sec && s.sec["1"], y, Y0) || at(s.gdp, y, Y0)); }, fmt: function (v) { return E.pct(v); } },
    lq: { src: "QCEW", fixed: true, f: function (s) { var q = s.qcew && (s.qcew.sectors || []).filter(function (x) { return x.naics === state.stQ; })[0]; return q && q.lq != null ? q.lq : null; }, fmt: function (v) { return E.num(v, 2); } }
  };
  var ORDER = ["gdp", "growth", "gdppc", "pcpi", "jobs", "share", "lq"];
  function yr() { return M[state.stMetric].fixed ? Y1 : state.stYear; }
  function val(k, m, y) { return M[m].f(D.states[k], y); }
  function ranks(m, y) { // [{k, v, r}] sorted high to low; nulls last without rank
    var a = KEYS.map(function (k) { return { k: k, v: val(k, m, y) }; });
    a.sort(function (p, q) { return p.v == null ? 1 : q.v == null ? -1 : q.v - p.v; });
    a.forEach(function (x, i) { x.r = x.v == null ? null : i + 1; });
    return a;
  }
  ST.val = val; ST.ranks = ranks; ST.load = load;
  var SEQ = [12, 30, 48, 68, 88].map(function (p) { return "color-mix(in srgb, var(--text-primary) " + p + "%, var(--fill-primary-on))"; });
  var DIV = ["color-mix(in srgb, var(--chart-1) 85%, var(--fill-primary-on))", "color-mix(in srgb, var(--chart-1) 40%, var(--fill-primary-on))", "color-mix(in srgb, var(--text-primary) 10%, var(--fill-primary-on))",
    "color-mix(in srgb, var(--chart-2) 40%, var(--fill-primary-on))", "color-mix(in srgb, var(--chart-2) 85%, var(--fill-primary-on))"];
  function scale(rk) { // 5 bins: quantiles, or fixed cut points around 1.0 for the location quotient
    if (state.stMetric === "lq") return { cuts: [0.5, 0.8, 1.25, 2], col: DIV };
    var v = rk.filter(function (x) { return x.v != null; }).map(function (x) { return x.v; }).sort(function (a, b) { return a - b; });
    return { cuts: [0.2, 0.4, 0.6, 0.8].map(function (q) { return v.length ? v[Math.floor(q * v.length)] : 0; }), col: SEQ, lo: v[0], hi: v[v.length - 1] };
  }
  function color(sc, v) { if (v == null) return "var(--fill-tertiary)"; var i = 0; while (i < 4 && v >= sc.cuts[i]) i++; return sc.col[i]; }

  function stat(label, fig, sub, src) { return '<div class="x-row"><span>' + esc(label) + (sub ? '<br><span class="x-sub">' + sub + "</span>" : "") + '<br><span class="x-sub">' + src + "</span></span><b>" + fig + "</b></div>"; }
  function src(table, y, unit) { return t("st.src", { table: bdi(esc(table)), year: bdi(String(y)), unit: esc(unit) }); }
  function rankOf(k, m, y) { if (k === "US") return ""; var x = ranks(m, y).filter(function (z) { return z.k === k; })[0]; return x && x.r ? esc(t("st.rank", { r: x.r })) : ""; }
  function nz(v, f) { return v == null ? esc(t("st.na")) : f(v); }
  function spark(k) {
    var s = D.states[k], us = D.states.US, idx = function (a) { var b = a && a[0]; return (a || []).map(function (v) { return v == null || !b ? null : v / b * 100; }); };
    var A = idx(s.real), B = idx(us.real), all = A.concat(B).filter(function (v) { return v != null; }), lo = Math.min.apply(0, all), hi = Math.max.apply(0, all), sp = hi - lo || 1, w = Y1 - Y0;
    var line = function (a, c, dash) { var p = []; a.forEach(function (v, i) { if (v != null) p.push(((L.isRTL() ? 1 - i / w : i / w) * 200).toFixed(1) + "," + (46 - (v - lo) / sp * 42).toFixed(1)); }); return '<polyline fill="none" stroke="' + c + '" stroke-width="1.5"' + (dash ? ' stroke-dasharray="3 3"' : "") + ' vector-effect="non-scaling-stroke" points="' + p.join(" ") + '"/>'; };
    var nmS = nm(s.name), last = function (a) { return E.num(a[a.length - 1], 0); };
    return '<div class="x-st-spark"><svg viewBox="0 0 200 48" preserveAspectRatio="none" role="img" aria-label="' + esc(t("st.sparkAria", { name: nmS, a: last(A), b: last(B) })) + '">' + line(B, "var(--text-secondary)", true) + line(A, "var(--text-primary)") + '</svg></div><p class="x-sub">' + esc(t("st.spark", { name: nmS })) + "</p>";
  }
  function panel() {
    var k = state.stSel || "US", s = D.states[k], us = D.states.US, y = state.stYear, el = $("x-panel"), q = s.qcew || {};
    var g = M.gdp.f(s, y), pc = M.pcpi.f(s, y), uPc = M.pcpi.f(us, y), pop = at(s.pop, y, P0), r = function (m) { return rankOf(k, m, y); };
    el.innerHTML = (k !== "US" ? '<p><button class="link" type="button" data-us style="all:unset;cursor:pointer;text-decoration:underline;min-height:var(--tap);display:inline-flex;align-items:center">' + esc(t("st.showUs")) + "</button></p>" : "") +
      '<p class="x-sub">' + y + "</p><h3>" + (k === "US" ? esc(t("st.us")) : nameBi(s.name)) + "</h3>" + (s.region ? '<p class="x-sub">' + esc(t("st.region", { r: nm(s.region) })) + "</p>" : "") +
      '<div class="x-rows">' +
      stat(t("st.p.gdp"), nz(g, E.bn), r("gdp"), src("SAGDP2", y, t("st.u.gdp"))) +
      stat(t("st.p.growth"), M.growth.f(s, y) == null ? esc(t("st.na")) : E.growth(M.growth.f(s, y)), r("growth"), src("SAGDP9", y, t("st.u.growth"))) +
      (k !== "US" ? stat(t("st.p.share"), nz(div(g, M.gdp.f(us, y)), function (v) { return E.pct(v); }), "", src("SAGDP2", y, t("st.u.gdp"))) : "") +
      stat(t("st.p.pop"), nz(pop, function (v) { return E.num(v); }), "", src("SAINC1", y, t("st.u.pop"))) +
      stat(t("st.p.gdppc"), nz(M.gdppc.f(s, y), E.usd), r("gdppc"), src("SAGDP2 ÷ SAINC1", y, t("st.u.gdppc"))) +
      stat(t("st.p.pcpi"), nz(pc, E.usd), [r("pcpi"), k !== "US" && div(pc, uPc) != null ? esc(t("st.p.vsUs", { pct: E.pct(pc / uPc, 0) })) : ""].filter(Boolean).join(" · "), src("SAINC1", y, t("st.u.pcpi"))) +
      stat(t("st.p.jobs"), nz(M.jobs.f(s, y), function (v) { return E.num(v); }), r("jobs"), src("SAINC4", y, t("st.u.jobs"))) +
      stat(t("st.p.qJobs"), nz(q.emp, function (v) { return E.num(v); }), "", src("QCEW", 2025, t("st.u.jobs"))) +
      stat(t("st.p.qPay"), nz(q.pay, E.usd), "", src("QCEW", 2025, t("st.u.pcpi"))) + "</div>" +
      (k !== "US" ? spark(k) : "") + '<div id="x-st-detail"></div>';
    var b = el.querySelector("[data-us]"); if (b) b.addEventListener("click", function () { pick("US"); });
    if (typeof ST.renderDetail === "function") ST.renderDetail(k, $("x-st-detail"));
  }
  function pick(k) { state.stSel = state.stSel === k ? "US" : k; draw(); }
  function hot(k, on, ev) {
    document.querySelectorAll('.x-view [data-k="' + k + '"]').forEach(function (n) { n.classList.toggle("is-hot", on); });
    var tip = $("x-st-tip"), wrap = $("x-st-map"); if (!tip || !wrap) return;
    if (!on) { tip.hidden = true; return; }
    var m = state.stMetric, x = ranks(m, yr()).filter(function (z) { return z.k === k; })[0];
    tip.innerHTML = esc(nm(D.states[k].name)) + " · " + (x.v == null ? esc(t("st.na")) : M[m].fmt(x.v)) + (x.r ? " · " + esc(t("st.rank", { r: x.r })) : "");
    var box = wrap.getBoundingClientRect(), r = ev && ev.target.getBoundingClientRect ? ev.target.getBoundingClientRect() : box;
    var px = ev && ev.clientX != null && ev.type !== "focus" ? ev.clientX : r.left + r.width / 2, py = ev && ev.clientY != null && ev.type !== "focus" ? ev.clientY : r.top + r.height / 2;
    tip.style.left = Math.max(60, Math.min(box.width - 60, px - box.left)) + "px"; tip.style.top = Math.max(30, py - box.top) + "px"; tip.hidden = false;
  }
  function draw() {
    var m = state.stMetric, y = yr(), rk = ranks(m, y), sc = scale(rk), by = {}, mx = 0, mn = 0, sel = state.stSel;
    rk.forEach(function (x) { by[x.k] = x; if (x.v != null) { mx = Math.max(mx, x.v); mn = Math.min(mn, x.v); } });
    $("x-st-yl").textContent = y; $("x-st-eb").textContent = t("st.eyebrow", { year: y });
    $("x-st-svg").setAttribute("aria-label", t("st.mapAria", { metric: t("st.m." + m), year: y }));
    $("x-st-svg").querySelectorAll("[data-k]").forEach(function (n) { n.setAttribute("fill", color(sc, by[n.dataset.k].v)); n.classList.toggle("is-sel", n.dataset.k === sel); });
    $("x-st-legend").innerHTML = '<span>' + esc(t(m === "lq" ? "st.u.lq" : "st.legend")) + "</span>" + sc.col.map(function (c, i) {
      var a = i ? sc.cuts[i - 1] : sc.lo, b = i < 4 ? sc.cuts[i] : sc.hi;
      return '<span><i style="background:' + c + '"></i>' + (a == null ? "&lt; " + M[m].fmt(b) : b == null ? "≥ " + M[m].fmt(a) : M[m].fmt(a) + " – " + M[m].fmt(b)) + "</span>";
    }).join("") + '<span><i style="background:var(--fill-tertiary)"></i>' + esc(t("st.na")) + "</span>";
    var span = mx - mn || 1;
    $("x-st-rank").innerHTML = rk.map(function (x) {
      var w = x.v == null ? 0 : Math.abs(x.v) / span * 100, st = ((x.v < 0 ? x.v - mn : -mn) / span * 100);
      return '<button type="button" data-k="' + x.k + '"' + (x.k === sel ? ' class="is-sel" aria-pressed="true"' : "") + '><span class="x-sub">' + (x.r || "–") + "</span><span>" + esc(nm(D.states[x.k].name)) + '</span><span style="position:relative;height:10px"><span class="x-st-fill" style="position:absolute;inset-inline-start:' + st.toFixed(1) + "%;width:" + w.toFixed(1) + "%;background:" + color(sc, x.v) + '"></span></span><span class="x-st-v">' + (x.v == null ? esc(t("st.na")) : M[m].fmt(x.v)) + "</span></button>";
    }).join("");
    panel();
  }
  function view(el) {
    load(); clearInterval(timer); timer = null;
    if (!M[state.stMetric]) state.stMetric = "gdp";
    if (!state.stYear) state.stYear = Math.min(Y1, Math.max(Y0, state.year || Y1));
    if (!D.states[state.stSel]) state.stSel = "US";
    var m = state.stMetric, opt = function (v, label, on) { return '<option value="' + esc(v) + '"' + (on ? " selected" : "") + ">" + esc(label) + "</option>"; };
    var paths = KEYS.map(function (k) { var s = D.states[k]; return '<path data-k="' + k + '" tabindex="0" d="' + s.path + '"><title>' + esc(nm(s.name)) + "</title></path>"; }).join("") +
      (D.states["11"] ? '<circle data-k="11" tabindex="0" cx="880" cy="250" r="9"><title>' + esc(nm(D.states["11"].name)) + '</title></circle><text x="894" y="255">DC</text>' : "");
    el.innerHTML = '<section class="section"><div class="head"><p class="head__eyebrow" id="x-st-eb"></p><h2>' + esc(t("st.title")) + '</h2><p class="head__sub">' + esc(t("st.sub")) + "</p></div>" +
      '<div class="x-st-ctl" role="group">' + ORDER.map(function (k) { return '<button type="button" data-m="' + k + '" aria-pressed="' + (k === m) + '">' + esc(t("st.m." + k)) + (M[k].computed ? " (" + esc(t("st.computed")) + ")" : "") + "</button>"; }).join("") + "</div>" +
      (m === "share" ? '<div class="x-st-ctl"><label>' + esc(t("st.sector")) + ' <select class="x-field" id="x-st-sec">' + ST.sectors.map(function (l) { return opt(l.line, nm(l.name), String(l.line) === state.stSec); }).join("") + "</select></label></div>" : "") +
      (m === "lq" ? '<div class="x-st-ctl"><label>' + esc(t("st.sector")) + ' <select class="x-field" id="x-st-q">' + ST.qcew.map(function (n) { return opt(n, nm(D.qcewNames[n]), n === state.stQ); }).join("") + '</select></label></div><p class="fineprint">' + esc(t("st.lqYear")) + "</p>"
        : '<div class="x-st-ctl"><button class="btn" type="button" id="x-st-play">' + esc(t("st.play")) + '</button><label for="x-st-y">' + esc(t("st.year")) + '</label><input type="range" id="x-st-y" min="' + Y0 + '" max="' + Y1 + '" value="' + state.stYear + '"><b id="x-st-yl"></b></div>') +
      (m === "lq" ? '<b id="x-st-yl" hidden></b>' : "") +
      '<p class="fineprint">' + esc(t("st.u." + m)) + " · " + bdi(esc(M[m].src)) + "</p>" +
      '<div class="x-st-map" id="x-st-map" dir="ltr"><svg id="x-st-svg" viewBox="0 0 975 610" role="img">' + paths + '</svg><div class="x-st-tip" id="x-st-tip" hidden></div></div><div class="x-st-legend" id="x-st-legend"></div></section>' +
      '<section class="section"><div class="head"><h2 id="x-st-rt">' + esc(t("st.rankTitle", { metric: t("st.m." + m), year: yr() })) + '</h2></div><div class="x-st-rank" id="x-st-rank"></div><div id="x-st-below"></div></section>';
    el.querySelectorAll("[data-m]").forEach(function (b) { b.addEventListener("click", function () { state.stMetric = b.dataset.m; view(el); }); });
    var on = function (id, ev, fn) { var n = $(id); if (n) n.addEventListener(ev, fn); };
    on("x-st-sec", "change", function (e) { state.stSec = e.target.value; draw(); });
    on("x-st-q", "change", function (e) { state.stQ = e.target.value; draw(); });
    var setY = function (y) { state.stYear = y; $("x-st-rt").textContent = t("st.rankTitle", { metric: t("st.m." + state.stMetric), year: yr() }); draw(); };
    on("x-st-y", "input", function (e) { setY(+e.target.value); });
    on("x-st-play", "click", function (e) {
      var b = e.target, stop = function () { clearInterval(timer); timer = null; b.textContent = t("st.play"); };
      if (timer) return stop();
      if (state.stYear >= Y1) state.stYear = Y0 - 1;
      b.textContent = t("st.pause");
      timer = setInterval(function () { if (!document.body.contains(b)) return stop(); var y = state.stYear + 1; $("x-st-y").value = y; setY(y); if (y >= Y1) stop(); }, 700);
    });
    [$("x-st-svg"), $("x-st-rank")].forEach(function (box) {
      box.addEventListener("mouseover", function (e) { var n = e.target.closest("[data-k]"); if (n) hot(n.dataset.k, true, e); });
      box.addEventListener("mousemove", function (e) { var n = e.target.closest("[data-k]"); if (n && box.id === "x-st-svg") hot(n.dataset.k, true, e); });
      box.addEventListener("mouseout", function (e) { var n = e.target.closest("[data-k]"); if (n) hot(n.dataset.k, false); });
      box.addEventListener("focusin", function (e) { var n = e.target.closest("[data-k]"); if (n) hot(n.dataset.k, true, e); });
      box.addEventListener("focusout", function (e) { var n = e.target.closest("[data-k]"); if (n) hot(n.dataset.k, false); });
      box.addEventListener("click", function (e) { var n = e.target.closest("[data-k]"); if (n) pick(n.dataset.k); });
      box.addEventListener("keydown", function (e) { var n = e.target.closest("[data-k]"); if (n && n.tagName !== "BUTTON" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(n.dataset.k); } });
    });
    draw();
    if (typeof ST.renderBelow === "function") ST.renderBelow($("x-st-below"));
  }
  E.register("states", view);
})();
