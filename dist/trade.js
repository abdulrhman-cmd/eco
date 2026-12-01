/* Trade by partner, part 1: hero, world map or flow ribbons, rank list and partner panel (Census country.xlsx). Data is parsed on first visit.
   Exposes E.TR = {data, xm, val, ranks, ent, …}; part 2 can add E.TR.renderPartner(code, el) and E.TR.renderBelow(el). Group codes are "g:0003". */
(function () {
  "use strict";
  var E = window.EconApp; if (!E) return;
  var $ = E.$, esc = E.esc, t = E.t, nm = E.name, nameBi = E.nameBi, bdi = E.bdi, L = E.I18N, state = E.state;
  [
    ["tr.eyebrow", "Trade · {year}", "التجارة · {year}"], ["tr.title", "Who the United States trades goods with.", "الشركاء التجاريون للولايات المتحدة في تجارة السلع."],
    ["tr.sub", "Pick a measure and a year. Hover a country for its value and rank; select it for details.", "اختر مقياسًا وسنة. مرّر المؤشر فوق دولة لعرض قيمتها وترتيبها، واخترها لعرض التفاصيل."],
    ["tr.h.x", "Goods exports, {year}", "صادرات السلع، {year}"], ["tr.h.m", "Goods imports, {year}", "واردات السلع، {year}"],
    ["tr.h.bal", "Goods trade balance, a flow, {year}", "الميزان التجاري للسلع (تدفق)، {year}"],
    ["tr.h.ytd", "Total trade, Jan–Sep 2026 vs Jan–Sep 2025", "إجمالي التجارة، يناير–سبتمبر 2026 مقارنةً بيناير–سبتمبر 2025"],
    ["tr.h.ytdSub", "Exports {x} · imports {m}", "الصادرات {x} · الواردات {m}"],
    ["tr.src", "Source: {src} · goods, Census basis · calendar year · $bn", "المصدر: {src} · السلع على أساس مكتب الإحصاء · السنة التقويمية · بمليارات الدولارات"],
    ["tr.census", "U.S. Census Bureau", "مكتب الإحصاء الأمريكي"], ["tr.m.total", "Total trade", "إجمالي التجارة"], ["tr.m.x", "Exports", "الصادرات"], ["tr.m.m", "Imports", "الواردات"],
    ["tr.m.bal", "Balance", "الميزان"], ["tr.m.chg", "Change since a base year", "التغير منذ سنة الأساس"], ["tr.u.x", "Goods exports, $bn", "صادرات السلع، بمليارات الدولارات"],
    ["tr.u.total", "Exports plus imports, $bn", "الصادرات مضافًا إليها الواردات، بمليارات الدولارات"], ["tr.u.m", "General imports, $bn", "الواردات العامة، بمليارات الدولارات"],
    ["tr.u.bal", "Exports minus imports, $bn. Red is a US deficit, green a surplus; ranked by size.", "الصادرات ناقص الواردات، بمليارات الدولارات. الأحمر عجز للولايات المتحدة والأخضر فائض؛ مرتبة حسب الحجم."],
    ["tr.u.chg", "Percent change in total trade since {base}; ranks cover partners with at least $1bn of trade in {base}.", "نسبة التغير في إجمالي التجارة منذ {base}؛ يشمل الترتيب الشركاء الذين بلغت تجارتهم مليار دولار على الأقل في {base}."],
    ["tr.u.chgYtd", "Percent change in total trade, Jan–Sep 2026 vs Jan–Sep 2025.", "نسبة التغير في إجمالي التجارة، يناير–سبتمبر 2026 مقارنةً بيناير–سبتمبر 2025."],
    ["tr.ytdNote", "Jan–Sep 2026 is year to date and is compared only with Jan–Sep 2025.", "بيانات يناير–سبتمبر 2026 منذ بداية العام، ولا تُقارَن إلا بيناير–سبتمبر 2025."],
    ["tr.base", "Base year", "سنة الأساس"], ["tr.year", "Year", "السنة"], ["tr.ytd", "{year} Jan–Sep", "يناير–سبتمبر {year}"],
    ["tr.v.map", "Map", "الخريطة"], ["tr.v.flows", "Flows", "التدفقات"], ["tr.l.c", "Countries", "الدول"], ["tr.l.r", "Regions", "الأقاليم"],
    ["tr.mapAria", "World map of US trade partners colored by {metric}, {year}", "خريطة العالم للشركاء التجاريين للولايات المتحدة ملوّنة حسب {metric}، {year}"],
    ["tr.flowAria", "Top 15 export and import partners, {year}; ribbon width is proportional to dollars", "أكبر 15 شريكًا في الصادرات والواردات، {year}؛ عرض الشريط يتناسب مع القيمة بالدولار"],
    ["tr.expTo", "Exports to", "الصادرات إلى"], ["tr.impFrom", "Imports from", "الواردات من"], ["tr.us", "United States", "الولايات المتحدة"], ["tr.na", "no data", "لا توجد بيانات"],
    ["tr.rank", "rank {r} of {n}", "المرتبة {r} من {n}"], ["tr.deficit", "deficit", "عجز"], ["tr.surplus", "surplus", "فائض"], ["tr.legend", "Quintiles", "الشرائح الخمسية"],
    ["tr.rankTitle", "Top 25 partners by {metric}, {year}.", "أكبر 25 شريكًا حسب {metric}، {year}."], ["tr.rankTitleR", "Regions and groups by {metric}, {year}.", "الأقاليم والتكتلات حسب {metric}، {year}."],
    ["tr.hint", "Select a country on the map, in the flows or in the list.", "اختر دولة من الخريطة أو التدفقات أو القائمة."], ["tr.all", "All partners", "جميع الشركاء"],
    ["tr.back", "Back to all partners", "العودة إلى جميع الشركاء"], ["tr.p.share", "Share of US total trade", "الحصة من إجمالي تجارة الولايات المتحدة"], ["tr.p.rank", "Rank by total trade", "الترتيب حسب إجمالي التجارة"],
    ["tr.p.yoy", "Change in total trade from {prev}", "التغير في إجمالي التجارة عن {prev}"], ["tr.p.ytdSub", "Total trade {a} vs {b}", "إجمالي التجارة {a} مقابل {b}"],
    ["tr.spark", "Exports and imports, {a}–{b}, $bn", "الصادرات والواردات، {a}–{b}، بمليارات الدولارات"], ["tr.sparkAria", "{name}: exports {x} and imports {m} in {year}.", "{name}: الصادرات {x} والواردات {m} في {year}."],
    ["tr.mn", "${v} mn", "{v} مليون دولار"],
    ["tr.psrc", "Census, country.xlsx, calendar year, $bn", "مكتب الإحصاء، country.xlsx، السنة التقويمية، بمليارات الدولارات"]
  ].forEach(function (r) { L.DICT.en[r[0]] = r[1]; L.DICT.ar[r[0]] = r[2]; });

  var TR = E.TR = E.TR || {}, D = null, Y0 = 2002, Y1 = 2025, YTD = 2026, CODES = [], GROUPS = [], BY49 = {}, W = "g:0015";
  var MS = ["total", "x", "m", "bal", "chg"], CX = "var(--chart-1)", CM = "var(--chart-2)"; function load() {
    if (D) return D;
    D = TR.data = JSON.parse($("trade-data").textContent);
    Y0 = D.years[0]; Y1 = D.years[1]; YTD = Y1 + 1;
    CODES = TR.codes = Object.keys(D.partners);
    GROUPS = TR.groups = Object.keys(D.groups).filter(function (c) { return c !== "0015" && c !== "0007"; }).map(function (c) { return "g:" + c; });
    CODES.forEach(function (c) { var p = D.partners[c]; if (p.m49 != null && p.m49 !== "") BY49[String(+p.m49)] = c; });
    return D;
  }
  function ent(c) { return c.indexOf("g:") === 0 ? D.groups[c.slice(2)] : D.partners[c]; }
  function pair(x, m) { return x == null && m == null ? null : { x: x || 0, m: m || 0 }; }
  function ytd(o, i) { return pair(o.xYtd ? o.xYtd[i] : null, o.mYtd ? o.mYtd[i] : null); }
  function xm(o, y) { return !o ? null : y === YTD ? ytd(o, 1) : pair(o.x ? o.x[y - Y0] : null, o.m ? o.m[y - Y0] : null); }
  function tot(v) { return v ? v.x + v.m : null; }
  function chg(a, b) { return a == null || !b ? null : a / b - 1; }
  function base(o, y) { return y === YTD ? ytd(o, 0) : xm(o, state.trBase); }
  function val(o, m, y) {
    var v = xm(o, y); if (!v) return null;
    return m === "total" ? v.x + v.m : m === "x" ? v.x : m === "m" ? v.m : m === "bal" ? v.x - v.m : chg(v.x + v.m, tot(base(o, y)));
  }
  function ranks(keys, m, y) { // [{k, v, r}] largest first; the balance ranks by size, change only for partners with ≥ $1bn in the base
    var a = keys.map(function (k) { return { k: k, v: val(ent(k), m, y) }; }).filter(function (z) { return z.v != null && (m !== "chg" || tot(base(ent(z.k), y)) >= 1); });
    a.sort(function (p, q) { return m === "bal" ? Math.abs(q.v) - Math.abs(p.v) : q.v - p.v; });
    a.forEach(function (z, i) { z.r = i + 1; }); return a;
  }
  function spct(v) { var s = E.pct(v); return v > 0 ? s.replace(/^(\u2066?)/, "$1+") : s; }
  function money(v) { // below $1bn show millions, so small values never read "$0.0 bn"
    var a = Math.abs(v); if (v == null || !isFinite(v) || !a || a >= 1) return E.bn(v);
    var s = t("tr.mn", { v: E.num(a * 1000, a < 0.01 ? 1 : 0) }); return v < 0 ? "−" + s : s;
  }
  function fmt(m, v) { return v == null ? t("tr.na") : m === "chg" ? spct(v) : m === "bal" ? t(v < 0 ? "tr.deficit" : "tr.surplus") + " " + money(v) : money(v); }
  function yLabel(y) { return y === YTD ? t("tr.ytd", { year: YTD }) : String(y); }
  var SEQ = [12, 30, 48, 68, 88].map(function (p) { return "color-mix(in srgb, var(--text-primary) " + p + "%, var(--fill-primary-on))"; });
  var DIV = [85, 55, 25].map(function (p) { return "color-mix(in srgb, var(--chart-bad) " + p + "%, var(--fill-primary-on))"; }).concat([25, 55, 85].map(function (p) { return "color-mix(in srgb, var(--chart-good) " + p + "%, var(--fill-primary-on))"; }));
  var US_FILL = "color-mix(in srgb, var(--text-secondary) 30%, var(--fill-primary-on))";
  function scale(m, rk) {
    if (m === "bal") return { cuts: [-50, -10, 0, 10, 50], col: DIV };
    if (m === "chg") return { cuts: [-0.25, -0.05, 0, 0.25, 1], col: DIV };
    var v = rk.map(function (z) { return z.v; }).sort(function (a, b) { return a - b; });
    return { cuts: [0.2, 0.4, 0.6, 0.8].map(function (q) { return v.length ? v[Math.floor(q * v.length)] : 0; }), col: SEQ };
  }
  function color(sc, v) { if (v == null) return "var(--fill-tertiary)"; var i = 0; while (i < sc.cuts.length && v >= sc.cuts[i]) i++; return sc.col[i]; }
  TR.xm = xm; TR.val = val; TR.ranks = ranks; TR.ent = ent; TR.load = load; TR.fmt = fmt; TR.yLabel = yLabel; TR.scale = scale; TR.color = color; TR.money = money;

  function row(label, fig, sub) { return '<div class="x-row"><span>' + esc(label) + (sub ? '<br><span class="x-sub">' + sub + "</span>" : "") + "</span><b>" + fig + "</b></div>"; }
  function spark(o) {
    var all = o.x.concat(o.m).filter(function (v) { return v != null; }), hi = Math.max.apply(0, all.concat(1e-9)), w = Y1 - Y0;
    var line = function (a, c) { var p = []; a.forEach(function (v, i) { if (v != null) p.push(((L.isRTL() ? 1 - i / w : i / w) * 200).toFixed(1) + "," + (46 - v / hi * 42).toFixed(1)); }); return '<polyline fill="none" stroke="' + c + '" stroke-width="1.5" vector-effect="non-scaling-stroke" points="' + p.join(" ") + '"/>'; };
    var v = xm(o, Y1) || { x: null, m: null };
    return '<div class="x-st-spark"><svg viewBox="0 0 200 48" preserveAspectRatio="none" role="img" aria-label="' + esc(t("tr.sparkAria", { name: nm(o.name), x: E.bn(v.x), m: E.bn(v.m), year: Y1 })) + '">' + line(o.x, CX) + line(o.m, CM) + "</svg></div>" +
      '<p class="x-tr-key"><span><i style="background:' + CX + '"></i>' + esc(t("tr.m.x")) + '</span><span><i style="background:' + CM + '"></i>' + esc(t("tr.m.m")) + '</span></p><p class="x-sub">' + esc(t("tr.spark", { a: Y0, b: Y1 })) + "</p>";
  }
  function panel() {
    var c = state.trSel, o = c ? ent(c) : D.groups["0015"], y = state.trY, v = xm(o, y), wv = xm(D.groups["0015"], y), el = $("x-panel"), isG = c && c.indexOf("g:") === 0;
    var rk = c ? ranks(isG ? GROUPS : CODES, "total", y) : [], me = rk.filter(function (z) { return z.k === c; })[0];
    var pv = y === YTD ? ytd(o, 0) : y > Y0 ? xm(o, y - 1) : null, a = ytd(o, 1), b = ytd(o, 0);
    el.innerHTML = (c ? '<p><button type="button" data-all style="all:unset;cursor:pointer;text-decoration:underline;min-height:var(--tap);display:inline-flex;align-items:center">' + esc(t("tr.back")) + "</button></p>" : "") +
      '<p class="x-sub">' + esc(yLabel(y)) + "</p><h3>" + (c ? nameBi(o.name) : esc(t("tr.all"))) + "</h3>" + (c ? "" : '<p class="fineprint">' + esc(t("tr.hint")) + "</p>") +
      '<div class="x-rows">' + row(t("tr.m.x"), esc(E.bn(v && v.x))) + row(t("tr.m.m"), esc(E.bn(v && v.m))) +
      row(t("tr.h.bal", { year: yLabel(y) }), v ? esc(fmt("bal", v.x - v.m)) : esc(t("tr.na"))) +
      (c && v && tot(wv) ? row(t("tr.p.share"), esc(E.pct(tot(v) / tot(wv)))) : "") +
      (me ? row(t("tr.p.rank"), esc(t("tr.rank", { r: me.r, n: rk.length }))) : "") +
      (y !== YTD ? row(t("tr.p.yoy", { prev: y - 1 }), E.growth(pv ? chg(tot(v), tot(pv)) : null)) : "") +
      row(t("tr.h.ytd"), E.growth(chg(tot(a), tot(b))), esc(t("tr.p.ytdSub", { a: E.bn(tot(a)), b: E.bn(tot(b)) })) + "<br>" + esc(t("tr.h.ytdSub", { x: spct(a && b ? chg(a.x, b.x) : null), m: spct(a && b ? chg(a.m, b.m) : null) }))) + "</div>" +
      (o.x && o.m ? spark(o) : "") + '<p class="x-sub">' + esc(t("tr.psrc")) + '</p><div id="x-tr-detail"></div>';
    var bk = el.querySelector("[data-all]"); if (bk) bk.addEventListener("click", function () { pick(null); });
    if (c && typeof TR.renderPartner === "function") TR.renderPartner(c, $("x-tr-detail"));
  }
  function pick(k) { state.trSel = k && state.trSel !== k ? k : null; draw(); }
  function flows(y) {
    var rx = ranks(CODES, "x", y).slice(0, 15), rm = ranks(CODES, "m", y).slice(0, 15), rtl = L.isRTL(), sel = state.trSel;
    var box = $("x-tr-flow"), Wd = Math.max(560, (box && box.clientWidth) || 720), sum = function (l) { return l.reduce(function (s, z) { return s + z.v; }, 0); };
    var k = 380 / Math.max(sum(rx), sum(rm), 1e-9), gap = 6, T = 40, MIN = 16, us = Math.max(sum(rx), sum(rm)) * k, out = "", Hmax = 0;
    function side(list, isX) {
      var left = isX !== rtl, nx = left ? Wd * 0.3 : Wd * 0.7 - 10, ux = left ? Wd / 2 - 10 : Wd / 2 + 10, ex = left ? nx + 10 : nx, mid = (ux + ex) / 2, col = isX ? CX : CM;
      var y0 = T, uy = T + (us - sum(list) * k) / 2;
      out += '<text class="x-tr-h" x="' + (left ? nx + 10 : nx) + '" y="' + (T - 14) + '" text-anchor="' + (left ? "end" : "start") + '">' + esc(t(isX ? "tr.expTo" : "tr.impFrom")) + "</text>";
      list.forEach(function (z) {
        var h = Math.max(1, z.v * k), slot = Math.max(h, MIN), py = y0 + (slot - h) / 2, uh = z.v * k, s = z.k === sel ? ' class="is-sel"' : "", f = function (n) { return n.toFixed(1); };
        out += '<path data-k="' + z.k + '"' + s + ' fill="' + col + '" d="M' + f(ux) + "," + f(uy) + "C" + f(mid) + "," + f(uy) + " " + f(mid) + "," + f(py) + " " + f(ex) + "," + f(py) + "L" + f(ex) + "," + f(py + h) + "C" + f(mid) + "," + f(py + h) + " " + f(mid) + "," + f(uy + uh) + " " + f(ux) + "," + f(uy + uh) + 'Z"><title>' + esc(nm(D.partners[z.k].name) + " · " + E.bn(z.v)) + "</title></path>" +
          '<rect data-k="' + z.k + '" x="' + f(nx) + '" y="' + f(py) + '" width="10" height="' + f(h) + '" fill="' + col + '"/>' +
          '<text x="' + f(left ? nx - 6 : nx + 16) + '" y="' + f(y0 + slot / 2 + 4) + '" text-anchor="' + (left ? "end" : "start") + '">' + esc(E.trunc(nm(D.partners[z.k].name), 18)) + " · " + esc(E.bn(z.v)) + "</text>";
        y0 += slot + gap; uy += uh;
      });
      Hmax = Math.max(Hmax, y0, T + us);
    }
    side(rx, true); side(rm, false);
    out += '<rect x="' + (Wd / 2 - 10) + '" y="' + T + '" width="20" height="' + us.toFixed(1) + '" fill="var(--text-primary)" rx="3"/><text x="' + Wd / 2 + '" y="' + (T + us + 18).toFixed(1) + '" text-anchor="middle">' + esc(t("tr.us")) + "</text>";
    return '<svg viewBox="0 0 ' + Wd + " " + Math.ceil(Hmax + 30) + '" role="img" aria-label="' + esc(t("tr.flowAria", { year: yLabel(y) })) + '">' + out + "</svg>";
  }
  function draw() {
    var m = state.trM, y = state.trY, rk = ranks(CODES, m, y), sc = scale(m, rk), by = {}, sel = state.trSel, list = state.trList === "r" ? ranks(GROUPS, m, y) : rk.slice(0, 25);
    rk.forEach(function (z) { by[z.k] = z; }); TR.cur = { m: m, y: y, ranks: rk, by: by, n: rk.length };
    $("x-tr-eb").textContent = t("tr.eyebrow", { year: yLabel(y) }); $("x-tr-yl").textContent = yLabel(y);
    $("x-tr-rt").textContent = t(state.trList === "r" ? "tr.rankTitleR" : "tr.rankTitle", { metric: t("tr.m." + m), year: yLabel(y) });
    if (state.trView === "flows") $("x-tr-flow").innerHTML = flows(y);
    else {
      $("x-tr-svg").setAttribute("aria-label", t("tr.mapAria", { metric: t("tr.m." + m), year: yLabel(y) }));
      $("x-tr-svg").querySelectorAll("[data-k]").forEach(function (n) { var k = n.dataset.k; n.setAttribute("fill", color(sc, val(ent(k), m, y))); n.classList.toggle("is-sel", k === sel); });
      $("x-tr-legend").innerHTML = "<span>" + esc(m === "bal" || m === "chg" ? t("tr.m." + m) : t("tr.legend")) + "</span>" + sc.col.map(function (c, i) {
        var a = i ? sc.cuts[i - 1] : null, b = i < sc.cuts.length ? sc.cuts[i] : null, f = function (v) { return m === "chg" ? spct(v) : money(v); };
        return "<span><i style=\"background:" + c + '"></i>' + esc(a == null ? "< " + f(b) : b == null ? "≥ " + f(a) : f(a) + " – " + f(b)) + "</span>";
      }).join("") + '<span><i style="background:' + US_FILL + '"></i>' + esc(t("tr.us")) + '</span><span><i style="background:var(--fill-tertiary)"></i>' + esc(t("tr.na")) + "</span>";
    }
    var mx = 0, mn = 0; list.forEach(function (z) { mx = Math.max(mx, z.v); mn = Math.min(mn, z.v); }); var span = mx - mn || 1;
    $("x-tr-rank").innerHTML = list.map(function (z) {
      var w = Math.abs(z.v) / span * 100, st = (z.v < 0 ? z.v - mn : -mn) / span * 100;
      return '<button type="button" data-k="' + z.k + '"' + (z.k === sel ? ' class="is-sel" aria-pressed="true"' : "") + '><span class="x-sub">' + z.r + "</span><span>" + esc(nm(ent(z.k).name)) + '</span><span style="position:relative;height:10px"><span class="x-st-fill" style="position:absolute;inset-inline-start:' + st.toFixed(1) + "%;width:" + w.toFixed(1) + "%;background:" + color(sc, z.v) + '"></span></span><span class="x-st-v">' + esc(fmt(m, z.v)) + "</span></button>";
    }).join("");
    panel();
  }
  function tip(k, on, ev) {
    var tp = $("x-tr-tip"), wrap = $("x-tr-map"); if (!tp || !wrap) return;
    if (!on) { tp.hidden = true; return; }
    var cur = TR.cur, z = k && cur.by[k];
    tp.textContent = k ? nm(ent(k).name) + " · " + fmt(cur.m, val(ent(k), cur.m, cur.y)) + (z ? " · " + t("tr.rank", { r: z.r, n: cur.n }) : "") : t("tr.us");
    var bx = wrap.getBoundingClientRect(), r = ev.target.getBoundingClientRect(), mouse = ev.clientX != null && ev.type !== "focusin";
    var px = mouse ? ev.clientX : r.left + r.width / 2, py = mouse ? ev.clientY : r.top + r.height / 2;
    tp.style.left = Math.max(60, Math.min(bx.width - 60, px - bx.left)) + "px"; tp.style.top = Math.max(30, py - bx.top) + "px"; tp.hidden = false;
  }
  function view(el) {
    load();
    if (MS.indexOf(state.trM) < 0) state.trM = "total";
    if (!state.trY) state.trY = Y1; if (!state.trBase) state.trBase = 2015; if (!state.trView) state.trView = "map"; if (!state.trList) state.trList = "c";
    if (state.trSel && !ent(state.trSel)) state.trSel = null;
    var m = state.trM, y = state.trY, w = D.groups["0015"], v = xm(w, Y1), a = ytd(w, 1), b = ytd(w, 0);
    var src = (D.meta.sources || []).filter(function (s) { return /census/i.test(s.org || ""); })[0];
    var chip = function (attr, k, label, on) { return '<button type="button" ' + attr + '="' + k + '" aria-pressed="' + on + '">' + esc(label) + "</button>"; };
    var stat = function (fig, label) { return '<div class="stat"><span class="stat__fig">' + fig + '</span><span class="stat__label">' + label + "</span></div>"; };
    var paths = Object.keys(D.map).map(function (id) {
      var g = D.map[id], k = BY49[id], us = id === "840";
      return '<path d="' + g.d + '"' + (us ? ' class="x-tr-us" data-us fill="' + US_FILL + '"' : k ? ' data-k="' + k + '" tabindex="0"' : ' fill="var(--fill-tertiary)"') + "><title>" + esc(us ? t("tr.us") : k ? nm(D.partners[k].name) : nm(g.n)) + "</title></path>";
    }).join("");
    var yrs = ""; for (var i = Y1 - 1; i >= Y0; i--) yrs += '<option value="' + i + '"' + (i === state.trBase ? " selected" : "") + ">" + i + "</option>";
    el.innerHTML = '<section class="section"><div class="head"><p class="head__eyebrow" id="x-tr-eb"></p><h2>' + esc(t("tr.title")) + '</h2><p class="head__sub">' + esc(t("tr.sub")) + "</p></div>" +
      '<section class="stats">' + stat(esc(E.bn(v.x)), esc(t("tr.h.x", { year: Y1 }))) + stat(esc(E.bn(v.m)), esc(t("tr.h.m", { year: Y1 }))) + stat(esc(E.bn(v.x - v.m)), esc(t("tr.h.bal", { year: Y1 }))) +
      stat(esc(spct(chg(tot(a), tot(b)))), esc(t("tr.h.ytd")) + "<br>" + esc(t("tr.h.ytdSub", { x: spct(chg(a.x, b.x)), m: spct(chg(a.m, b.m)) }))) + "</section>" +
      '<p class="fineprint">' + t("tr.src", { src: src && src.url ? '<a class="link" href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(t("tr.census")) + "</a>" : esc(t("tr.census")) }) + " · " + esc(t("tr.ytdNote")) + "</p>" +
      '<div class="x-st-ctl" role="group">' + MS.map(function (k) { return chip("data-m", k, t("tr.m." + k), k === m); }).join("") + "</div>" +
      '<div class="x-st-ctl"><label for="x-tr-y">' + esc(t("tr.year")) + '</label><input type="range" id="x-tr-y" min="' + Y0 + '" max="' + YTD + '" value="' + y + '"><b id="x-tr-yl"></b>' +
      (m === "chg" && y !== YTD ? '<label>' + esc(t("tr.base")) + ' <select class="x-field" id="x-tr-base">' + yrs + "</select></label>" : "") + "</div>" +
      '<p class="fineprint">' + esc(m === "chg" ? (y === YTD ? t("tr.u.chgYtd") : t("tr.u.chg", { base: state.trBase })) : t("tr.u." + m)) + "</p>" +
      '<div class="x-st-ctl" role="group">' + chip("data-v", "map", t("tr.v.map"), state.trView === "map") + chip("data-v", "flows", t("tr.v.flows"), state.trView === "flows") + "</div>" +
      (state.trView === "flows" ? '<div class="x-tr-flow" id="x-tr-flow" dir="ltr"></div>' :
        '<div class="x-st-map x-tr-map" id="x-tr-map" dir="ltr"><svg id="x-tr-svg" viewBox="0 0 960 500" role="img">' + paths + '</svg><div class="x-st-tip" id="x-tr-tip" hidden></div></div><div class="x-st-legend" id="x-tr-legend"></div>') + "</section>" +
      '<section class="section"><div class="head"><h2 id="x-tr-rt"></h2></div><div class="x-st-ctl" role="group">' + chip("data-l", "c", t("tr.l.c"), state.trList === "c") + chip("data-l", "r", t("tr.l.r"), state.trList === "r") + "</div>" +
      '<div class="x-st-rank" id="x-tr-rank"></div><div id="x-tr-below"></div></section>';
    el.querySelectorAll("[data-m]").forEach(function (n) { n.addEventListener("click", function () { state.trM = n.dataset.m; view(el); }); });
    el.querySelectorAll("[data-v]").forEach(function (n) { n.addEventListener("click", function () { state.trView = n.dataset.v; view(el); }); });
    el.querySelectorAll("[data-l]").forEach(function (n) { n.addEventListener("click", function () { state.trList = n.dataset.l; view(el); }); });
    $("x-tr-y").addEventListener("input", function (e) { var was = state.trY === YTD; state.trY = +e.target.value; if (m === "chg" && was !== (state.trY === YTD)) view(el); else draw(); });
    var bs = $("x-tr-base"); if (bs) bs.addEventListener("change", function (e) { state.trBase = +e.target.value; view(el); });
    [$("x-tr-svg"), $("x-tr-flow"), $("x-tr-rank")].forEach(function (box) {
      if (!box) return;
      var hit = function (e) { return e.target.closest("[data-k],[data-us]"); };
      if (box.id === "x-tr-svg") {
        ["mouseover", "mousemove", "focusin"].forEach(function (ev) { box.addEventListener(ev, function (e) { var n = hit(e); if (n) tip(n.dataset.k, true, e); }); });
        ["mouseout", "focusout"].forEach(function (ev) { box.addEventListener(ev, function (e) { if (hit(e)) tip(null, false); }); });
      }
      box.addEventListener("click", function (e) { var n = e.target.closest("[data-k]"); if (n) pick(n.dataset.k); });
      box.addEventListener("keydown", function (e) { var n = e.target.closest("[data-k]"); if (n && n.tagName !== "BUTTON" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(n.dataset.k); } });
    });
    draw();
    if (typeof TR.renderBelow === "function") TR.renderBelow($("x-tr-below"));
  }
  E.register("trade", view);
})();
