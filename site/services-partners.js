/* Services trade, part 2: partner map, top-15 rank race, regions strip and partner panel (BEA ISA Tables 2.3, 2.4, 3.3; ITA Table 1.5).
   Loaded after services.js; adds E.SV.renderPartners(el) and follows the shared year through "sv:year". Map paths come from E.TR (trade.js). */
(function () {
  "use strict";
  var E = window.EconApp, SV = E && E.SV; if (!SV || !SV.load) return;
  var $ = E.$, esc = E.esc, t = E.t, term = E.term, nm = E.name, nameBi = E.nameBi, L = E.I18N, state = E.state, bn = E.bn, pct = E.pct;
  [
    ["sv.pt.eb", "Trading partners · {year}", "الشركاء التجاريون · {year}"], ["sv.pt.title", "Where US services go, and where they come from.", "إلى أين تذهب الخدمات الأمريكية، ومن أين تأتي."],
    ["sv.pt.sub", "Select a country on the map or in the race to see its services trade. Move the year slider or press Play to travel through time.", "اختر دولة من الخريطة أو من سباق الترتيب لعرض تجارة الخدمات معها. حرّك شريط السنوات أو اضغط «تشغيل» للتنقّل عبر الزمن."],
    ["sv.pt.m.total", "Total trade", "إجمالي التجارة"], ["sv.pt.m.x", "Exports", "الصادرات"], ["sv.pt.m.m", "Imports", "الواردات"], ["sv.pt.m.bal", "Balance", "الرصيد"],
    ["sv.pt.u.total", "Services exports plus imports, $bn.", "صادرات الخدمات مضافًا إليها وارداتها، بمليارات الدولارات."],
    ["sv.pt.u.x", "Services exports to each partner, $bn.", "صادرات الخدمات إلى كل شريك، بمليارات الدولارات."], ["sv.pt.u.m", "Services imports from each partner, $bn.", "واردات الخدمات من كل شريك، بمليارات الدولارات."],
    ["sv.pt.u.bal", "Exports minus imports, $bn: green where the United States runs a services surplus with the partner, red where it runs a deficit.", "الصادرات ناقص الواردات، بمليارات الدولارات: الأخضر حيث تحقق الولايات المتحدة فائضًا في الخدمات مع الشريك، والأحمر حيث تسجّل عجزًا."],
    ["sv.pt.aria", "World map of US services trade partners colored by {metric}, {year}", "خريطة العالم لشركاء الولايات المتحدة في تجارة الخدمات ملوّنة حسب {metric}، {year}"],
    ["sv.pt.note", "Before 2018 BEA publishes 90 countries and areas; others appear grey.", "قبل عام 2018 ينشر مكتب التحليل الاقتصادي الأمريكي بيانات 90 دولة ومنطقة؛ وتظهر البقية باللون الرمادي."],
    ["sv.pt.leg", "Quintiles", "الشرائح الخمسية"], ["sv.pt.us", "United States", "الولايات المتحدة"], ["sv.pt.na", "no data", "لا توجد بيانات"], ["sv.pt.rank", "rank {r} of {n}", "المرتبة {r} من {n}"],
    ["sv.pt.race", "Top 15 partners by {metric}, {year}", "أكبر 15 شريكًا حسب {metric}، {year}"],
    ["sv.pt.raceSub", "Countries only: regions, groupings such as the European Union, and unallocated trade are left out. Press Play to watch the order change.", "الدول فقط: تُستبعد الأقاليم والتكتلات مثل الاتحاد الأوروبي والتجارة غير الموزّعة. اضغط «تشغيل» لمتابعة تغيّر الترتيب."],
    ["sv.pt.raceBal", "Ranked by the size of the balance, surplus or deficit.", "مرتبة حسب حجم الرصيد، فائضًا كان أو عجزًا."],
    ["sv.pt.reg", "Services trade by region, {a}–{b}", "تجارة الخدمات حسب الإقليم، {a}–{b}"], ["sv.pt.regSub", "Exports and imports, $bn; the vertical line marks {year}. Select a region to open it.", "الصادرات والواردات، بمليارات الدولارات؛ ويشير الخط العمودي إلى عام {year}. اختر إقليمًا لعرض تفاصيله."],
    ["sv.pp.eb", "Services partner · {year}", "شريك في تجارة الخدمات · {year}"], ["sv.pp.rank", "Rank by {metric}", "الترتيب حسب {metric}"], ["sv.pp.yoy", "Change on {prev}", "التغيّر مقارنةً بعام {prev}"],
    ["sv.pp.buy", "What they buy from us", "ما يشترونه منا"], ["sv.pp.sell", "What they sell to us", "ما يبيعونه لنا"], ["sv.pp.bf", "Services by type, {year}, $bn", "الخدمات حسب النوع، {year}، بمليارات الدولارات"],
    ["sv.pp.top", "Largest export lines in detail, {year}", "أكبر بنود الصادرات تفصيلًا، {year}"], ["sv.pp.gs", "Goods and services balance, {year}", "ميزان السلع والخدمات، {year}"], ["sv.pp.tot", "Total", "الإجمالي"],
    ["sv.pp.dig", "Digital trade, {year}", "التجارة الرقمية، {year}"], ["sv.pp.ofX", "{v} of services exports", "{v} من صادرات الخدمات"], ["sv.pp.ofM", "{v} of services imports", "{v} من واردات الخدمات"],
    ["sv.pp.only24", "Detail by service type is published only for the 90 countries and areas in Table 2.3.", "لا تُنشر التفاصيل حسب نوع الخدمة إلا للدول والمناطق الـ90 الواردة في الجدول 2.3."],
    ["sv.pp.back", "Back to all services", "العودة إلى جميع الخدمات"],
    ["sv.pp.src", "Sources: BEA International Services Tables 2.3 / 2.4 / 3.3; ITA Table 1.5 · {year} · $bn", "المصادر: مكتب التحليل الاقتصادي الأمريكي (BEA)، جداول الخدمات الدولية 2.3 / 2.4 / 3.3؛ جدول المعاملات الدولية 1.5 · {year} · بمليارات الدولارات"]
  ].forEach(function (r) { L.DICT.en[r[0]] = r[1]; L.DICT.ar[r[0]] = r[2]; });
  var D = null, H, TD, BY = {}, NAMES = [], Y0, Y1, EY0, root = null, pool = {}, cur = null, ROW = 44, TOP = 15;
  var MS = ["total", "x", "m", "bal"], REG = ["Canada", "Europe", "Latin America and Other Western Hemisphere", "Africa", "Middle East", "Asia and Pacific"];
  var SKIP = /^(All countries|International organizations|Unallocated|European Union|Euro area|CAFTA)|other|unallocated/i;
  var SEQ = [12, 30, 48, 68, 88].map(function (p) { return "color-mix(in srgb, var(--text-primary) " + p + "%, var(--fill-primary-on))"; });
  var DIV = [85, 55, 25].map(function (p) { return "color-mix(in srgb, var(--chart-bad) " + p + "%, var(--fill-primary-on))"; }).concat([25, 55, 85].map(function (p) { return "color-mix(in srgb, var(--chart-good) " + p + "%, var(--fill-primary-on))"; }));
  var US_FILL = "color-mix(in srgb, var(--text-secondary) 30%, var(--fill-primary-on))";
  function init() {
    if (D) return;
    D = SV.load(); H = SV.helpers; Y0 = D.meta.years[0]; Y1 = D.meta.years[1]; EY0 = D.expanded.years[0];
    TD = E.TR && E.TR.load ? E.TR.load() : JSON.parse($("trade-data").textContent);
    Object.keys(D.m49).forEach(function (n) { if (!SKIP.test(n)) { BY[String(+D.m49[n])] = n; NAMES.push(n); } });
  }
  /* Table 2.4 (expanded) for 2018 on, Table 2.3 before, or wherever 2.4 lacks the area */
  function xm(n, y) {
    var ex = D.expanded.areas[n], c = D.countries[n], o = y >= EY0 && ex ? ex : c, i = o === ex ? y - EY0 : y - Y0;
    if (!o || i < 0 || i >= o.x.length) return null;
    var x = o.x[i], m = o.m[i]; return x == null && m == null ? null : { x: x, m: m };
  }
  function val(n, y, m) {
    var p = xm(n, y); if (!p) return null;
    if (m === "x" || m === "m") return p[m];
    return p.x == null || p.m == null ? null : m === "bal" ? p.x - p.m : p.x + p.m;
  }
  function ranks(y, m) {
    var key = function (z) { return m === "bal" ? Math.abs(z.v) : z.v; }, by = {};
    var list = NAMES.map(function (n) { return { k: n, v: val(n, y, m) }; }).filter(function (z) { return z.v != null; }).sort(function (a, b) { return key(b) - key(a); });
    list.forEach(function (z, i) { z.r = i + 1; by[z.k] = z; });
    return { list: list, by: by };
  }
  function fv(m, v) { return v == null ? t("sv.pt.na") : m === "bal" ? H.sgn(v) + H.word(v) : bn(v); }
  function scale(m, list) {
    if (m === "bal") return { cuts: [-10, -2, 0, 2, 10], col: DIV };
    var v = list.map(function (z) { return z.v; }).sort(function (a, b) { return a - b; });
    return { cuts: [0.2, 0.4, 0.6, 0.8].map(function (q) { return v.length ? v[Math.floor(q * v.length)] : 0; }), col: SEQ };
  }
  function color(sc, v) { if (v == null) return "var(--fill-tertiary)"; var i = 0; while (i < sc.cuts.length && v >= sc.cuts[i]) i++; return sc.col[i]; }
  function barCol(m, v) { return m === "bal" ? (v < 0 ? "var(--chart-bad)" : "var(--chart-good)") : m === "x" ? "var(--chart-1)" : m === "m" ? "var(--chart-2)" : "var(--chart-ink)"; }
  function spark(a, b, i, lab) {
    var rt = L.isRTL(), n = Math.max(a.length, 2), hi = 1, fx = function (k) { var f = k / (n - 1) * 200; return (rt ? 200 - f : f).toFixed(1); };
    [a, b].forEach(function (s) { s.forEach(function (v) { if (v > hi) hi = v; }); });
    var path = function (s) { var d = "", pen = false; s.forEach(function (v, k) { if (v == null) { pen = false; return; } d += (pen ? "L" : "M") + fx(k) + "," + (46 - v / hi * 42).toFixed(1); pen = true; }); return d; };
    return '<svg viewBox="0 0 200 48" preserveAspectRatio="none" role="img" aria-label="' + esc(lab) + '"><line x1="' + fx(i) + '" x2="' + fx(i) + '" y1="0" y2="48" style="stroke:var(--stroke-primary)" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + path(a) + '" style="fill:none;stroke:var(--chart-1);stroke-width:1.5" vector-effect="non-scaling-stroke"/><path d="' + path(b) + '" style="fill:none;stroke:var(--chart-2);stroke-width:1.5" vector-effect="non-scaling-stroke"/></svg>';
  }
  function key() { return '<span class="x-sv-sw x-sv-sw--x"></span>' + esc(t("sv.p.x")) + ' <span class="x-sv-sw x-sv-sw--m"></span>' + esc(t("sv.p.m")); }

  /* ---------- draw for the current year and measure ---------- */
  function draw() {
    if (!root || !root.isConnected) return;
    var y = state.svYear, m = state.svpM, rk = ranks(y, m), sc = scale(m, rk.list), mt = t("sv.pt.m." + m), svg = $("x-svp-svg");
    cur = { y: y, m: m, rk: rk };
    $("x-svp-eb").textContent = t("sv.pt.eb", { year: y }); $("x-svp-note").hidden = y >= EY0;
    svg.setAttribute("aria-label", t("sv.pt.aria", { metric: mt, year: y }));
    svg.querySelectorAll("[data-n]").forEach(function (p) { var z = rk.by[p.dataset.n]; p.setAttribute("fill", color(sc, z ? z.v : null)); p.classList.toggle("is-sel", p.dataset.n === state.svPart); });
    var rng = function (a, b) { var A = a == null ? null : Math.abs(a), B = b == null ? null : Math.abs(b); return A == null ? "< " + bn(B) : B == null ? "≥ " + bn(A) : m === "bal" && (a === 0 || b === 0) ? "< " + bn(A || B) : bn(Math.min(A, B)) + " – " + bn(Math.max(A, B)); };
    $("x-svp-legend").innerHTML = "<span>" + esc(m === "bal" ? mt : t("sv.pt.leg")) + "</span>" + sc.col.map(function (c, i) {
      var a = i ? sc.cuts[i - 1] : null, b = i < sc.cuts.length ? sc.cuts[i] : null, w = m === "bal" ? t(i < 3 ? "sv.deficit" : "sv.surplus") + " " : "";
      return '<span><i style="background:' + c + '"></i>' + esc(w + (m === "bal" && i < 3 ? rng(b, a) : rng(a, b))) + "</span>";
    }).join("") + '<span><i style="background:' + US_FILL + '"></i>' + esc(t("sv.pt.us")) + '</span><span><i style="background:var(--fill-tertiary)"></i>' + esc(t("sv.pt.na")) + "</span>";
    $("x-svp-rt").textContent = t("sv.pt.race", { metric: mt, year: y });
    race(rk.list.slice(0, TOP), m); regions(y);
    if (state.svPart) panel(state.svPart);
  }
  function race(top, m) {
    var box = $("x-svp-race"), mx = 0, on = {};
    top.forEach(function (z) { mx = Math.max(mx, Math.abs(z.v)); }); mx = mx || 1;
    top.forEach(function (z, i) {
      var r = pool[z.k];
      if (!r) {
        r = pool[z.k] = document.createElement("button"); r.type = "button"; r.className = "x-svp-r"; r.dataset.n = z.k;
        r.style.transform = "translateY(" + TOP * ROW + "px)"; r.style.opacity = "0";
        r.innerHTML = '<span class="x-sub"></span><span>' + esc(nm(z.k)) + '</span><span class="x-svp-t" aria-hidden="true"><i></i></span><span class="x-svp-v"></span>';
        box.appendChild(r); void r.offsetWidth;
      }
      on[z.k] = 1; r.hidden = false; r.tabIndex = 0; r.removeAttribute("aria-hidden");
      r.style.transform = "translateY(" + i * ROW + "px)"; r.style.opacity = "1"; r.classList.toggle("is-sel", z.k === state.svPart);
      r.children[0].textContent = z.r; r.children[3].textContent = fv(m, z.v);
      var bar = r.children[2].firstChild; bar.style.transform = "scaleX(" + (Math.abs(z.v) / mx).toFixed(4) + ")"; bar.style.background = barCol(m, z.v);
      r.setAttribute("aria-label", z.r + ". " + nm(z.k) + ": " + fv(m, z.v));
    });
    Object.keys(pool).forEach(function (k) { if (!on[k]) { var r = pool[k]; r.style.transform = "translateY(" + TOP * ROW + "px)"; r.style.opacity = "0"; r.tabIndex = -1; r.setAttribute("aria-hidden", "true"); } });
  }
  function regions(y) {
    var i = y - Y0;
    $("x-svp-reg").innerHTML = REG.filter(function (r) { return D.countries[r]; }).map(function (r) {
      var c = D.countries[r];
      return '<button type="button" data-n="' + esc(r) + '" aria-pressed="' + (state.svPart === r) + '"><b>' + esc(nm(r)) + "</b><span>" + esc(t("sv.p.x") + " " + H.bnp(H.at(c.x, i)) + " · " + t("sv.p.m") + " " + H.bnp(H.at(c.m, i))) +
        "</span>" + spark(c.x, c.m, i, nm(r) + ": " + t("sv.spark", { a: Y0, b: Y1 })) + "</button>";
    }).join("");
  }

  /* ---------- partner panel ---------- */
  function panel(n) {
    var y = state.svYear, i = y - Y0, p = xm(n, y) || {}, x = p.x, mm = p.m, b = x != null && mm != null ? x - mm : null, q = xm(n, y - 1) || {}, z = cur.rk.by[n], tx = H.at(D.total.x, i), C = D.countries[n];
    var g = function (a, c) { return a != null && c ? a / c - 1 : null; }, sub = function (a, c) { return a == null || c == null ? null : a - c; };
    var row = function (k, v) { return '<div class="x-row"><span>' + esc(k) + "</span><b>" + v + "</b></div>"; }, hd = function (k, o) { return '<p class="x-sub x-svp-h">' + esc(t(k, o)) + "</p>"; };
    var sx = [], sm = []; for (var k = Y0; k <= Y1; k++) { var r = xm(n, k) || {}; sx.push(r.x == null ? null : r.x); sm.push(r.m == null ? null : r.m); }
    var h = '<p class="x-sub">' + esc(t("sv.pp.eb", { year: y })) + "</p><h3>" + nameBi(n) + '</h3><div class="x-rows">' + row(t("sv.p.x"), esc(H.bnp(x))) + row(t("sv.p.m"), esc(H.bnp(mm))) + row(t("sv.p.bal"), esc(H.sgn(b) + H.word(b))) +
      row(t("sv.pp.rank", { metric: t("sv.pt.m." + cur.m) }), esc(z ? t("sv.pt.rank", { r: z.r, n: cur.rk.list.length }) : t("sv.np"))) + row(t("sv.p.share"), esc(x != null && tx ? pct(x / tx) : t("sv.np"))) +
      row(t("sv.pp.yoy", { prev: y - 1 }), esc(t("sv.p.x")) + " " + E.growth(g(x, q.x)) + "<br>" + esc(t("sv.p.m")) + " " + E.growth(g(mm, q.m))) +
      '<div class="x-row"><span class="x-sub">' + esc(t("sv.spark", { a: Y0, b: Y1 })) + " " + key() + "</span>" + spark(sx, sm, i, t("sv.spark", { a: Y0, b: Y1 })) + "</div></div>";
    if (C) {
      var ty = D.types.filter(function (d) { return d.depth === 1 && C.types[d.id]; }).map(function (d) { return { n: d.name, x: H.at(C.types[d.id].x, i), m: H.at(C.types[d.id].m, i) }; }).filter(function (r) { return r.x != null || r.m != null; }), mx = 0;
      ty.forEach(function (r) { mx = Math.max(mx, r.x || 0, r.m || 0); }); mx = mx || 1;
      var w = function (v) { return (Math.max(0, v || 0) / mx * 50).toFixed(2) + "%"; };
      if (ty.length) h += hd("sv.pp.bf", { year: y }) + '<div class="x-sv-key" aria-hidden="true"><span class="x-sv-key--x">' + esc(t("sv.pp.buy")) + '</span><span class="x-sv-key--m">' + esc(t("sv.pp.sell")) + "</span></div>" + ty.map(function (r) {
        return '<div class="x-svp-bf" role="group" aria-label="' + esc(nm(r.n) + ": " + t("sv.pp.buy") + " " + H.bnp(r.x) + ", " + t("sv.pp.sell") + " " + H.bnp(r.m)) + '"><span>' + esc(nm(r.n)) + '</span><span class="x-sv-tr" aria-hidden="true"><i class="x-sv-bx" style="width:' + w(r.x) + '"></i><i class="x-sv-bm" style="width:' + w(r.m) +
          '"></i></span><span class="x-sv-vs" aria-hidden="true"><em>' + esc(H.bnp(r.x)) + "</em><em>" + esc(H.bnp(r.m)) + "</em></span></div>";
      }).join("");
      var top = Object.keys(C.t25 || {}).filter(function (id) { var d = H.byId[id]; return d && d.depth > 1 && C.t25[id][0] != null; }).sort(function (a, c) { return C.t25[c][0] - C.t25[a][0]; }).slice(0, 5);
      if (top.length) h += hd("sv.pp.top", { year: Y1 }) + '<div class="x-rows">' + top.map(function (id) { return row(nm(H.byId[id].name), esc(bn(C.t25[id][0]))); }).join("") + "</div>";
    } else h += '<p class="fineprint">' + esc(t("sv.pp.only24")) + "</p>";
    var o = D.gsByArea[n], j = o ? y - o.years[0] : -1;
    if (o) {
      var gb = sub(H.at(o.gx, j), H.at(o.gm, j)), sb = sub(H.at(o.sx, j), H.at(o.sm, j)), tb = gb != null && sb != null ? gb + sb : null, bars = [["sv.goods", gb], ["sv.serv", sb], ["sv.pp.tot", tb]], gm = 0;
      bars.forEach(function (r) { gm = Math.max(gm, Math.abs(r[1] || 0)); }); gm = gm || 1;
      if (bars.some(function (r) { return r[1] != null; })) h += hd("sv.pp.gs", { year: y }) + bars.map(function (r) {
        var v = r[1], s = v == null ? "" : (v < 0 ? "inset-inline-end" : "inset-inline-start") + ":50%;width:" + (Math.abs(v) / gm * 50).toFixed(2) + "%;background:" + barCol("bal", v);
        return '<div class="x-svp-gs"><span>' + esc(t(r[0])) + "</span><b>" + esc(H.sgn(v) + H.word(v)) + '</b><span class="x-svp-dv" aria-hidden="true">' + (s ? '<i style="' + s + '"></i>' : "") + "</span></div>";
      }).join("");
    }
    if (C && C.dig) {
      var dy = D.digYears[1], di = dy - D.digYears[0], cx = H.at(C.x, dy - Y0), cm = H.at(C.m, dy - Y0), dg = C.dig;
      var dr = function (lab, dir, v, tot) { return row(lab + " · " + t(dir === "x" ? "sv.p.x" : "sv.p.m"), esc(H.bnp(v)) + (v != null && tot ? "<br><small>" + esc(t(dir === "x" ? "sv.pp.ofX" : "sv.pp.ofM", { v: pct(v / tot) })) + "</small>" : "")); };
      h += hd("sv.pp.dig", { year: dy }) + '<div class="x-rows">' + dr(term("ict"), "x", H.at(dg.ictX, di), cx) + dr(term("ict"), "m", H.at(dg.ictM, di), cm) + dr(term("ddServ"), "x", H.at(dg.ddX, di), cx) + dr(term("ddServ"), "m", H.at(dg.ddM, di), cm) + "</div>";
    }
    $("x-panel").innerHTML = h + '<p><button type="button" class="btn" data-svp-back>' + esc(t("sv.pp.back")) + '</button></p><p class="fineprint">' + esc(t("sv.pp.src", { year: y })) + "</p>";
  }
  function pick(n) {
    state.svPart = n && n !== state.svPart ? n : null;
    if (state.svPart) draw(); else SV.setYear(state.svYear);
  } SV.pickPartner = function (n) { if (n !== state.svPart) pick(n); };
  function tip(el, ev) {
    var tp = $("x-svp-tip"), wrap = $("x-svp-map"); if (!tp || !wrap) return;
    if (!el) { tp.hidden = true; return; }
    var n = el.dataset.n, z = n && cur.rk.by[n];
    tp.textContent = !n ? t("sv.pt.us") : nm(n) + " · " + (z ? fv(cur.m, z.v) + " · " + t("sv.pt.rank", { r: z.r, n: cur.rk.list.length }) : t("sv.pt.na"));
    var bx = wrap.getBoundingClientRect(), r = el.getBoundingClientRect(), mouse = ev.clientX != null && ev.type !== "focusin";
    var px = mouse ? ev.clientX : r.left + r.width / 2, py = mouse ? ev.clientY : r.top + r.height / 2;
    tp.style.left = Math.max(60, Math.min(bx.width - 60, px - bx.left)) + "px"; tp.style.top = Math.max(30, py - bx.top) + "px"; tp.hidden = false;
  }
  SV.renderPartners = function (el) {
    init(); if (!el) return;
    root = el; pool = {};
    if (MS.indexOf(state.svpM) < 0) state.svpM = "total";
    if (state.svPart && !D.m49[state.svPart] && !D.countries[state.svPart]) state.svPart = null;
    var paths = Object.keys(TD.map).map(function (id) {
      var g = TD.map[id], n = BY[id], us = id === "840";
      return '<path d="' + g.d + '"' + (us ? ' class="x-tr-us" data-us fill="' + US_FILL + '"' : n ? ' data-n="' + esc(n) + '" tabindex="0"' : ' fill="var(--fill-tertiary)"') + "><title>" + esc(us ? t("sv.pt.us") : nm(n || g.n)) + "</title></path>";
    }).join("") + Object.keys(D.dots || {}).filter(function (n) { return D.m49[n] != null && !TD.map[String(+D.m49[n])]; }).map(function (n) { var p = D.dots[n]; return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" data-n="' + esc(n) + '" tabindex="0"><title>' + esc(nm(n)) + "</title></circle>"; }).join("");
    var chip = function (k) { return '<button type="button" data-svm="' + k + '" aria-pressed="' + (state.svpM === k) + '">' + esc(t("sv.pt.m." + k)) + "</button>"; };
    el.innerHTML = '<section class="section"><div class="head"><p class="head__eyebrow" id="x-svp-eb"></p><h2>' + esc(t("sv.pt.title")) + '</h2><p class="head__sub">' + esc(t("sv.pt.sub")) + "</p></div>" +
      '<div class="x-st-ctl" role="group">' + MS.map(chip).join("") + '</div><p class="fineprint" id="x-svp-u"></p>' +
      '<div class="x-st-map x-tr-map" id="x-svp-map" dir="ltr"><svg id="x-svp-svg" viewBox="0 0 960 500" role="img">' + paths + '</svg><div class="x-st-tip" id="x-svp-tip" hidden></div></div><div class="x-st-legend" id="x-svp-legend"></div>' +
      '<p class="fineprint" id="x-svp-note" hidden>' + esc(t("sv.pt.note")) + "</p></section>" +
      '<section class="section"><div class="head"><h2 id="x-svp-rt"></h2><p class="head__sub" id="x-svp-rs"></p></div><div class="x-svp-race" id="x-svp-race" style="height:' + TOP * ROW + 'px"></div></section>' +
      '<section class="section"><div class="head"><h2>' + esc(t("sv.pt.reg", { a: Y0, b: Y1 })) + '</h2><p class="head__sub">' + esc(t("sv.pt.regSub", { year: state.svYear })) + " " + key() + '</p></div><div class="x-svp-reg" id="x-svp-reg"></div></section>';
    var unit = function () { $("x-svp-u").textContent = t("sv.pt.u." + state.svpM); $("x-svp-rs").textContent = t("sv.pt.raceSub") + (state.svpM === "bal" ? " " + t("sv.pt.raceBal") : ""); };
    el.querySelectorAll("[data-svm]").forEach(function (b) { b.addEventListener("click", function () {
      state.svpM = b.dataset.svm; el.querySelectorAll("[data-svm]").forEach(function (c) { c.setAttribute("aria-pressed", String(c === b)); }); unit(); draw(); }); });
    var svg = $("x-svp-svg"), hit = function (e) { return e.target.closest && e.target.closest("[data-n],[data-us]"); };
    ["mouseover", "mousemove", "focusin"].forEach(function (k) { svg.addEventListener(k, function (e) { var n = hit(e); if (n) tip(n, e); }); });
    ["mouseout", "focusout"].forEach(function (k) { svg.addEventListener(k, function (e) { if (hit(e)) tip(null); }); });
    svg.addEventListener("keydown", function (e) { var n = e.target.closest("[data-n]"); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(n.dataset.n); } });
    [svg, $("x-svp-race"), $("x-svp-reg")].forEach(function (b) { b.addEventListener("click", function (e) { var n = e.target.closest("[data-n]"); if (n) pick(n.dataset.n); }); });
    ["x-sv-bf", "x-sv-chips", "x-sv-crumbs"].forEach(function (id) { var b = $(id); if (b) b.addEventListener("click", function () { if (state.svPart) { state.svPart = null; draw(); } }); });
    unit(); draw();
  };
  document.addEventListener("sv:year", function () { draw(); var s = root && root.querySelector(".x-svp-reg"); if (s && s.previousElementSibling) { var p = s.previousElementSibling.querySelector(".head__sub"); if (p) p.innerHTML = esc(t("sv.pt.regSub", { year: state.svYear })) + " " + key(); } });
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-svp-back]")) pick(null); });
})();
