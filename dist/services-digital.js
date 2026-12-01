/* Services trade, part 3: the digital economy (BEA ISA Tables 3.1 / 3.3, Table 2.1 detail, ITA Table 1.1) plus notes and sources for the Services section.
   Loaded after services-partners.js; adds E.SV.renderDigital(el), follows "sv:year", and selects partners through E.SV.pickPartner. */
(function () {
  "use strict";
  var E = window.EconApp, SV = E && E.SV; if (!SV || !SV.load) return;
  var $ = E.$, esc = E.esc, t = E.t, term = E.term, nm = E.name, L = E.I18N, state = E.state, bn = E.bn, pct = E.pct;
  [
    ["sv.dg.eb", "Digital economy · {year}", "الاقتصاد الرقمي · {year}"], ["sv.dg.title", "The digital economy: exports with nothing in the container.", "الاقتصاد الرقمي: صادرات لا تحمل الحاويات منها شيئًا."],
    ["sv.dg.sub", "Many services never pass through a port: they travel as data. This is how much of US services trade could be delivered over a network.", "كثير من الخدمات لا يمرّ بأي ميناء، بل ينتقل في صورة بيانات. يبيّن هذا القسم حجم تجارة الخدمات الأمريكية القابلة للتقديم عبر الشبكات."],
    ["sv.dg.share", "In {year}, digitally deliverable services were {p} of US services exports, and ICT services {q}.", "في عام {year}، شكّلت الخدمات القابلة للتقديم رقميًا {p} من صادرات الخدمات الأمريكية، وشكّلت خدمات تقنية المعلومات والاتصالات {q}."],
    ["sv.dg.ictDef", "telecommunications, computer services, and licenses to reproduce or distribute software.", "الاتصالات، وخدمات الحاسوب، وتراخيص نسخ البرمجيات أو توزيعها."],
    ["sv.dg.ddDef", "services that can be delivered over computer networks. BEA measures this potential, not how each sale was actually delivered.", "الخدمات التي يمكن تقديمها عبر شبكات الحاسوب. ويقيس مكتب التحليل الاقتصادي هذه القابلية، لا الطريقة التي قُدّمت بها كل عملية بيع فعليًا."],
    ["sv.dg.of", "{v} of all services", "{v} من مجموع الخدمات"], ["sv.dg.bal", "Balances, {year}", "الموازين، {year}"],
    ["sv.dg.sq", "{a}: all services {x}, digitally deliverable {d}, ICT {i}. Square areas are proportional.", "{a}: جميع الخدمات {x}، والقابلة للتقديم رقميًا {d}، وتقنية المعلومات والاتصالات {i}. مساحات المربعات متناسبة."],
    ["sv.dg.bfT", "Which digital services cross the border, {year}.", "الخدمات الرقمية التي تعبر الحدود، {year}."],
    ["sv.dg.bfS", "Exports extend to one side, imports to the other, $bn. The two groups overlap: most ICT services are also digitally deliverable.", "تمتد الصادرات إلى جهة والواردات إلى الجهة الأخرى، بمليارات الدولارات. وتتداخل المجموعتان: فمعظم خدمات تقنية المعلومات والاتصالات قابلة للتقديم رقميًا أيضًا."],
    ["sv.dg.r.ins", "Insurance", "التأمين"], ["sv.dg.r.fin", "Financial services", "الخدمات المالية"], ["sv.dg.r.ip", "Intellectual property charges", "رسوم الملكية الفكرية"],
    ["sv.dg.r.tci", "Telecom, computer and information", "الاتصالات والحاسوب والمعلومات"], ["sv.dg.r.obs", "Other business services (digitally deliverable)", "خدمات الأعمال الأخرى (القابلة للتقديم رقميًا)"],
    ["sv.dg.r.pcr", "Personal, cultural and recreational (digitally deliverable)", "الخدمات الشخصية والثقافية والترفيهية (القابلة للتقديم رقميًا)"],
    ["sv.dg.r.sw", "Software licensing", "ترخيص البرمجيات"], ["sv.dg.r.tel", "Telecommunications", "الاتصالات"], ["sv.dg.r.comp", "Computer services", "خدمات الحاسوب"],
    ["sv.dg.spT", "Seven digital lines to watch, {year}.", "سبعة بنود رقمية جديرة بالمتابعة، {year}."],
    ["sv.dg.spS", "Exports and imports in the selected year, average annual export growth since the first published year, and the full series.", "الصادرات والواردات في السنة المختارة، ومتوسط النمو السنوي للصادرات منذ أول سنة منشورة، والسلسلة كاملة."],
    ["sv.dg.s.S56", "Computer software, incl. end-user licenses", "برمجيات الحاسوب، بما فيها تراخيص المستخدم النهائي"], ["sv.dg.s.S57", "Cloud computing and data storage", "الحوسبة السحابية وتخزين البيانات"],
    ["sv.dg.s.S58", "Other computer services", "خدمات الحاسوب الأخرى"], ["sv.dg.s.S44", "Software licensing (IP charges)", "ترخيص البرمجيات (رسوم الملكية الفكرية)"],
    ["sv.dg.s.S43", "Research and development licensing (IP charges)", "ترخيص نتائج البحث والتطوير (رسوم الملكية الفكرية)"], ["sv.dg.s.S61", "Database and information services", "خدمات قواعد البيانات والمعلومات"],
    ["sv.dg.s.S54", "Telecommunications", "الاتصالات"], ["sv.dg.starts", "not published before {y}", "غير منشور قبل عام {y}"],
    ["sv.dg.raceT", "How fast weightless exports grew against physical goods.", "مدى سرعة نمو الصادرات غير الملموسة مقارنةً بالسلع المادية."],
    ["sv.dg.raceS", "Exports indexed to {a} = 100, {a}–{b}. Goods on a balance of payments basis. By {b}, digitally deliverable exports were {d}× their {a} level, ICT exports {i}× and goods exports {g}×.", "الصادرات بمؤشر أساسه {a} = 100، {a}–{b}. السلع على أساس ميزان المدفوعات. وبحلول عام {b} بلغت الصادرات القابلة للتقديم رقميًا {d} ضعف مستواها في {a}، وصادرات تقنية المعلومات والاتصالات {i} ضعف، وصادرات السلع {g} ضعف."],
    ["sv.dg.l.dd", "Digitally deliverable exports", "الصادرات القابلة للتقديم رقميًا"], ["sv.dg.l.ict", "ICT exports", "صادرات تقنية المعلومات والاتصالات"], ["sv.dg.l.g", "Goods exports", "صادرات السلع"],
    ["sv.dg.raceA", "Indexed exports, {a}–{b}: digitally deliverable {d}×, ICT {i}×, goods {g}×", "الصادرات بمؤشر، {a}–{b}: القابلة للتقديم رقميًا {d} ضعف، وتقنية المعلومات والاتصالات {i} ضعف، والسلع {g} ضعف"],
    ["sv.dg.ptT", "Top 10 partners for digital services exports, {year}.", "أكبر 10 شركاء في صادرات الخدمات الرقمية، {year}."],
    ["sv.dg.ptS", "Countries only, ranked by digitally deliverable exports, $bn. Select a partner to open it.", "الدول فقط، مرتبة حسب الصادرات القابلة للتقديم رقميًا، بمليارات الدولارات. اختر شريكًا لعرض تفاصيله."],
    ["sv.dg.ptNone", "Partner detail for digital services is published from {y}. Move the slider to {y} or later.", "تُنشر تفاصيل الشركاء في الخدمات الرقمية ابتداءً من عام {y}. حرّك شريط السنوات إلى {y} أو ما بعده."],
    ["sv.dg.c.r", "Rank", "الترتيب"], ["sv.dg.c.p", "Partner", "الشريك"], ["sv.dg.c.dd", "Digitally deliverable", "القابلة للتقديم رقميًا"], ["sv.dg.c.ict", "ICT", "تقنية المعلومات والاتصالات"], ["sv.dg.c.sh", "ICT share", "حصة تقنية المعلومات والاتصالات"],
    ["sv.dg.nT", "Notes and sources: services trade", "ملاحظات ومصادر: تجارة الخدمات"], ["sv.dg.nN", "How to read these figures", "كيف تُقرأ هذه الأرقام"], ["sv.dg.nS", "Sources", "المصادر"], ["sv.dg.rel", "released {d}", "صدر في {d}"],
    ["sv.dg.aff", "Cross-border trade only. Services supplied through foreign affiliates of U.S. multinationals ($2,453.5 bn in 2024, BEA Table 4) are a different measure and are not mixed in; a future layer.", "التجارة عبر الحدود فقط. أما الخدمات التي تقدّمها الشركات التابعة الأجنبية للشركات الأمريكية متعددة الجنسيات (2,453.5 مليار دولار في عام 2024، الجدول 4 لمكتب التحليل الاقتصادي) فهي مقياس مختلف لا يُدمج هنا، وستُضاف في طبقة لاحقة."],
    ["sv.dg.src", "Sources: BEA International Services Tables 3.1 and 3.3, Table 2.1; ITA Table 1.1 · $bn", "المصادر: مكتب التحليل الاقتصادي الأمريكي (BEA)، جدولا الخدمات الدولية 3.1 و3.3، والجدول 2.1؛ جدول المعاملات الدولية 1.1 · بمليارات الدولارات"],
    ["sv.dg.n0", "Cross-border trade only: services traded between U.S. residents and foreign residents. Services supplied through foreign affiliates of U.S. multinationals (and U.S. affiliates of foreign multinationals) are a separate measure (BEA Tables 4–5) and are not included.", "التجارة عبر الحدود فقط: الخدمات المتبادلة بين المقيمين في الولايات المتحدة والمقيمين في الخارج. أما الخدمات المقدّمة عبر الشركات التابعة الأجنبية للشركات الأمريكية متعددة الجنسيات (والشركات التابعة الأمريكية للشركات الأجنبية متعددة الجنسيات) فهي مقياس منفصل (الجدولان 4–5 لمكتب التحليل الاقتصادي) وغير مشمولة."],
    ["sv.dg.n1", "\"Affiliated\" trade is still cross-border trade, between parents and affiliates in different countries; it is not the same as affiliate sales abroad.", "التجارة «بين الشركات المرتبطة» تظل تجارة عبر الحدود، تجري بين الشركات الأم والشركات التابعة لها في بلدان مختلفة، وهي تختلف عن مبيعات الشركات التابعة في الخارج."],
    ["sv.dg.n2", "Goods here are on a balance-of-payments (BOP) basis, which adjusts Census goods data for coverage and timing, so goods totals differ slightly from the Census figures in the Trade section.", "السلع هنا على أساس ميزان المدفوعات، الذي يعدّل بيانات السلع الصادرة عن مكتب الإحصاء من حيث التغطية والتوقيت، ولذلك تختلف إجماليات السلع قليلًا عن أرقام مكتب الإحصاء في قسم التجارة."],
    ["sv.dg.n3", "(D) suppressed to avoid disclosing individual companies and n.a. not available are shown as \"not published\". Country detail does not sum to totals because some values are suppressed.", "تظهر القيم المحجوبة (D) لتجنّب الكشف عن بيانات شركات بعينها، والقيم غير المتاحة (n.a.)، بعبارة «غير منشور». ولا تساوي تفاصيل الدول مجموع الإجماليات لأن بعض القيم محجوبة."],
    ["sv.dg.n4", "Digitally deliverable services are services that can be delivered over computer networks; BEA measures their potential to be delivered digitally, not how each transaction was actually delivered.", "الخدمات القابلة للتقديم رقميًا هي الخدمات التي يمكن تقديمها عبر شبكات الحاسوب؛ ويقيس مكتب التحليل الاقتصادي قابليتها للتقديم رقميًا، لا الطريقة التي قُدّمت بها كل معاملة فعليًا."],
    ["sv.dg.n5", "Map uses BEA Table 2.4 (237 countries and areas, 2018–2025) for totals; earlier years and service-type detail are available for the 90 countries and areas in Table 2.3.", "تعتمد الخريطة على الجدول 2.4 لمكتب التحليل الاقتصادي (237 دولة ومنطقة، 2018–2025) في الإجماليات؛ أما السنوات السابقة والتفاصيل حسب نوع الخدمة فمتاحة للدول والمناطق الـ90 الواردة في الجدول 2.3."]
  ].forEach(function (r) { L.DICT.en[r[0]] = r[1]; L.DICT.ar[r[0]] = r[2]; });

  var D = null, H, LN = {}, DY0, Y0, Y1, root = null, ch = null, PART = [];
  var BF = [[11, 18, "ins"], [12, 19, "fin"], [13, 20, "ip"], [14, 21, "tci"], [15, 22, "obs"], [16, 23, "pcr"]], ICT = [[2, 6, "sw"], [3, 7, "tel"], [4, 8, "comp"]];
  var SPOT = ["S56", "S57", "S58", "S44", "S43", "S61", "S54"], BFMX = 1;
  function init() {
    if (D) return; D = SV.load(); H = SV.helpers; Y0 = D.meta.years[0]; Y1 = D.meta.years[1]; DY0 = D.digital.years[0];
    D.digital.lines.forEach(function (l) { LN[+l.line] = l.v; });
    BF.concat(ICT).forEach(function (r) { [LN[r[0]], LN[r[1]]].forEach(function (a) { (a || []).forEach(function (v) { if (v > BFMX) BFMX = v; }); }); });
    PART = Object.keys(D.countries).filter(function (n) { var c = D.countries[n]; return c.dig && D.m49[n] != null && !/other|unallocated/i.test(n); });
  }
  function lv(n, y) { return H.at(LN[n], y - DY0); }
  function ratio(a, b) { return a != null && b ? pct(a / b) : t("sv.np"); }
  function row(k, v) { return '<div class="x-row"><span>' + esc(k) + "</span><b>" + v + "</b></div>"; }
  function sw(c) { return '<span class="x-sv-sw" style="background:' + c + '"></span>'; }
  var CT = "var(--fill-tertiary)", CD = "var(--chart-2)", CI = "var(--chart-1)";
  function squares(lab, a, b, c, y, mx) {
    var x = lv(a, y), d = lv(b, y), i = lv(c, y), rt = L.isRTL();
    var sq = function (v, col) { if (v == null || v <= 0) return ""; var s = 200 * Math.sqrt(v / mx); return '<rect x="' + (rt ? 200 - s : 0).toFixed(1) + '" y="' + (200 - s).toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + s.toFixed(1) + '" rx="4" style="fill:' + col + ';stroke:var(--fill-primary-on);stroke-width:1.5"/>'; };
    return '<div><h3>' + esc(lab) + '</h3><svg viewBox="0 0 200 200" style="width:100%;max-width:220px;height:auto;display:block;margin-block:12px" role="img" aria-label="' + esc(t("sv.dg.sq", { a: lab, x: H.bnp(x), d: H.bnp(d), i: H.bnp(i) })) + '">' + sq(x, CT) + sq(d, CD) + sq(i, CI) + '</svg><div class="x-rows">' +
      row(t("sv.allServ"), sw(CT) + esc(H.bnp(x))) + row(term("ddServ"), sw(CD) + esc(H.bnp(d)) + "<br><small>" + esc(t("sv.dg.of", { v: ratio(d, x) })) + "</small>") + row(term("ict"), sw(CI) + esc(H.bnp(i)) + "<br><small>" + esc(t("sv.dg.of", { v: ratio(i, x) })) + "</small>") + "</div></div>";
  }
  function bfRows(rows, y) {
    var w = function (v) { return (Math.max(0, v || 0) / BFMX * 50).toFixed(2) + "%"; };
    return rows.map(function (r) {
      var x = lv(r[0], y), m = lv(r[1], y), n = t("sv.dg.r." + r[2]);
      return '<div class="x-svp-bf" role="group" aria-label="' + esc(n + ": " + t("sv.p.x") + " " + H.bnp(x) + ", " + t("sv.p.m") + " " + H.bnp(m)) + '"><span>' + esc(n) + '</span><span class="x-sv-tr" aria-hidden="true"><i class="x-sv-bx" style="width:' + w(x) + '"></i><i class="x-sv-bm" style="width:' + w(m) +
        '"></i></span><span class="x-sv-vs" aria-hidden="true"><em>' + esc(H.bnp(x)) + "</em><em>" + esc(H.bnp(m)) + "</em></span></div>";
    }).join("");
  }
  function spark(n, i) {
    var rt = L.isRTL(), hi = 1, span = Y1 - Y0, fx = function (k) { var f = k / span * 200; return (rt ? 200 - f : f).toFixed(1); };
    [n.x, n.m].forEach(function (a) { (a || []).forEach(function (v) { if (v > hi) hi = v; }); });
    var path = function (a, c) { var d = "", pen = false; (a || []).forEach(function (v, k) { if (v == null) { pen = false; return; } d += (pen ? "L" : "M") + fx(k) + "," + (46 - v / hi * 42).toFixed(1); pen = true; }); return '<path d="' + d + '" style="fill:none;stroke:' + c + ';stroke-width:1.5" vector-effect="non-scaling-stroke"/>'; };
    return '<svg viewBox="0 0 200 48" preserveAspectRatio="none" role="img" aria-label="' + esc(t("sv.spark", { a: Y0, b: Y1 })) + '"><line x1="' + fx(i) + '" x2="' + fx(i) + '" y1="0" y2="48" style="stroke:var(--stroke-primary)" vector-effect="non-scaling-stroke"/>' + path(n.x, "var(--chart-1)") + path(n.m, "var(--chart-2)") + "</svg>";
  }
  function card(id, y) {
    var n = H.byId[id]; if (!n) return "";
    var i = y - Y0, f = -1; (n.x || []).some(function (v, k) { if (v != null) { f = k; return true; } return false; });
    var pre = f >= 0 && i < f, np = function (v) { return esc(pre ? t("sv.dg.starts", { y: Y0 + f }) : H.bnp(v)); }, c = pre ? null : H.cagr(n.x, i);
    return '<div><h3>' + esc(t("sv.dg.s." + id)) + '</h3><div class="x-rows">' + row(t("sv.p.x"), np(H.at(n.x, i))) + row(t("sv.p.m"), np(H.at(n.m, i))) +
      row(t("sv.p.cagr"), esc(c ? t("sv.p.cagrV", { v: pct(c.v), y: c.y }) : t("sv.np"))) + '<div class="x-row"><span class="x-sub">' + esc(t("sv.spark", { a: Y0, b: Y1 })) + "</span>" + spark(n, i) + "</div></div></div>";
  }
  function partners(y) {
    var dy = D.digYears, j = y - dy[0];
    if (y < dy[0] || y > dy[1]) return '<p class="fineprint">' + esc(t("sv.dg.ptNone", { y: dy[0] })) + "</p>";
    var top = PART.map(function (n) { var g = D.countries[n].dig; return { n: n, d: H.at(g.ddX, j), i: H.at(g.ictX, j) }; }).filter(function (z) { return z.d != null; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 10);
    var th = function (k) { return '<th scope="col">' + esc(t(k)) + "</th>"; }, dl = function (k) { return ' data-label="' + esc(t(k)) + '"'; };
    return '<div class="table-wrap"><table><thead><tr>' + th("sv.dg.c.r") + th("sv.dg.c.p") + th("sv.dg.c.dd") + th("sv.dg.c.ict") + th("sv.dg.c.sh") + "</tr></thead><tbody>" + top.map(function (z, k) {
      var on = z.n === state.svPart;
      return "<tr" + (on ? ' class="is-highlight"' : "") + '><td class="num"' + dl("sv.dg.c.r") + ">" + (k + 1) + '</td><th scope="row"><button type="button" class="link" data-dn="' + esc(z.n) + '" aria-pressed="' + on + '">' + esc(nm(z.n)) + '</button></th><td class="num"' + dl("sv.dg.c.dd") + ">" + esc(bn(z.d)) + '</td><td class="num"' + dl("sv.dg.c.ict") + ">" + esc(H.bnp(z.i)) + '</td><td class="muted"' + dl("sv.dg.c.sh") + ">" + esc(ratio(z.i, z.d)) + "</td></tr>";
    }).join("") + "</tbody></table></div>";
  }
  function upd() {
    if (!root || !root.isConnected) return;
    var y = state.svYear, mx = Math.max(lv(25, y) || 0, lv(26, y) || 0) || 1, b = function (k, n) { var v = lv(n, y); return k + " <b>" + esc(H.sgn(v) + H.word(v)) + "</b>"; };
    $("x-svd-eb").textContent = t("sv.dg.eb", { year: y });
    $("x-svd-share").textContent = t("sv.dg.share", { year: y, p: ratio(lv(10, y), lv(25, y)), q: ratio(lv(1, y), lv(25, y)) });
    $("x-svd-sq").innerHTML = squares(t("sv.x") + " " + y, 25, 10, 1, y, mx) + squares(t("sv.m") + " " + y, 26, 17, 5, y, mx);
    $("x-svd-bal").innerHTML = esc(t("sv.dg.bal", { year: y })) + ": " + [b(esc(t("sv.allServ")), 27), b(esc(term("ddServ")), 24), b(esc(term("ict")), 9)].join(" · ");
    $("x-svd-bft").textContent = t("sv.dg.bfT", { year: y });
    $("x-svd-bf").innerHTML = '<p class="x-sub x-svp-h">' + esc(term("ddServ")) + "</p>" + bfRows(BF, y) + '<p class="x-sub x-svp-h">' + esc(term("ict")) + "</p>" + bfRows(ICT, y);
    $("x-svd-spt").textContent = t("sv.dg.spT", { year: y }); $("x-svd-sp").innerHTML = SPOT.map(function (id) { return card(id, y); }).join("");
    $("x-svd-ptt").textContent = t("sv.dg.ptT", { year: y }); $("x-svd-pt").innerHTML = partners(y);
    if (ch) { var r = ch.data.labels.map(function (l) { return +l === y ? 4 : 0; }); ch.data.datasets.forEach(function (d) { d.pointRadius = r; }); ch.update("none"); }
  }
  function race() {
    var g = D.gs, go = Y0 - g.years[0], lab = [], gx = [], idx = function (a) { var b = a[0]; return a.map(function (v) { return v == null || !b ? null : +(v / b * 100).toFixed(1); }); };
    for (var y = Y0; y <= Y1; y++) { lab.push(String(y)); gx.push(H.at(g.goodsX, y - Y0 + go)); }
    var S = [["sv.dg.l.dd", idx(LN[10].slice(Y0 - DY0))], ["sv.dg.l.ict", idx(LN[1].slice(Y0 - DY0))], ["sv.dg.l.g", idx(gx)]], k = S.length ? lab.length - 1 : 0;
    var mult = function (s) { var v = s[1][k]; return v == null ? "—" : L.fmtNum(v / 100, 1); }, o = { a: Y0, b: Y1, d: mult(S[0]), i: mult(S[1]), g: mult(S[2]) }, rt = L.isRTL();
    $("x-svd-rs").textContent = t("sv.dg.raceS", o); $("x-svd-race").setAttribute("aria-label", t("sv.dg.raceA", o));
    if (ch) ch.destroy(); ch = null; if (!window.Chart) return;
    ch = new Chart($("x-svd-race"), { type: "line", data: { labels: lab, datasets: S.map(function (s) { return { label: t(s[0]), data: s[1] }; }) }, options: {
      interaction: { mode: "index", intersect: false },
      scales: { x: { reverse: rt }, y: { position: rt ? "right" : "left", ticks: { callback: function (v) { return L.fmtNum(v); } } } },
      plugins: { tooltip: { callbacks: { label: function (c) { return c.dataset.label + ": " + (c.raw == null ? t("sv.np") : L.fmtNum(c.raw)); } } } },
      onClick: function (e, els) { if (els.length) SV.setYear(Y0 + els[0].index); } } });
  }
  function notes() {
    var ns = (D.meta.notes || []).map(function (n, k) { var key = "sv.dg.n" + k; return "<li>" + esc(L.DICT.en[key] === n ? t(key) : n) + "</li>"; }).join("");
    var ss = (D.meta.sources || []).map(function (s) {
      return '<li><span lang="en" dir="ltr">' + esc(s.org) + " · " + esc(s.dataset) + "</span>" + (s.released ? " · " + esc(t("sv.dg.rel", { d: s.released })) : "") +
        (s.url ? ' · <a class="link" href="' + esc(s.url) + '" target="_blank" rel="noopener" dir="ltr">' + esc(String(s.url).replace(/^https?:\/\//, "").split("/")[0]) + "</a>" : "") + "</li>";
    }).join("");
    return '<section class="section"><div class="head"><h2>' + esc(t("sv.dg.nT")) + '</h2></div><div class="cards"><div><h3>' + esc(t("sv.dg.nN")) + '</h3><p class="quote">' + esc(t("sv.dg.aff")) + "</p><ul>" + ns + "</ul></div><div><h3>" + esc(t("sv.dg.nS")) + "</h3><ul>" + ss + "</ul></div></div></section>";
  }
  SV.renderDigital = function (el) {
    init(); if (!el) return; root = el;
    var sec = function (h, sub, body) { return '<section class="section"><div class="head"><h2' + h + "</h2>" + (sub ? '<p class="head__sub">' + sub + "</p>" : "") + "</div>" + body + "</section>"; };
    el.innerHTML = '<section class="section"><div class="head"><p class="head__eyebrow" id="x-svd-eb"></p><h2>' + esc(t("sv.dg.title")) + '</h2><p class="head__sub">' + esc(t("sv.dg.sub")) + "</p></div>" +
      '<div class="prose"><p id="x-svd-share"></p><p><b>' + esc(term("ict")) + ":</b> " + esc(t("sv.dg.ictDef")) + "</p><p><b>" + esc(term("ddServ")) + ":</b> " + esc(t("sv.dg.ddDef")) + "</p></div>" +
      '<div class="pair" id="x-svd-sq"></div><p class="fineprint" id="x-svd-bal"></p></section>' +
      sec(' id="x-svd-bft">', esc(t("sv.dg.bfS")), '<div class="x-sv-key" aria-hidden="true"><span class="x-sv-key--x">' + esc(t("sv.p.x")) + '</span><span class="x-sv-key--m">' + esc(t("sv.p.m")) + '</span></div><div id="x-svd-bf"></div>') +
      sec(' id="x-svd-spt">', esc(t("sv.dg.spS")) + ' <span class="x-sv-sw x-sv-sw--x"></span>' + esc(t("sv.p.x")) + ' <span class="x-sv-sw x-sv-sw--m"></span>' + esc(t("sv.p.m")), '<div class="cards" id="x-svd-sp"></div>') +
      sec(">" + esc(t("sv.dg.raceT")), '<span id="x-svd-rs"></span>', '<figure class="chart"><div class="chart__canvas chart__canvas--tall"><canvas id="x-svd-race" role="img"></canvas></div></figure>') +
      sec(' id="x-svd-ptt">', esc(t("sv.dg.ptS")), '<div id="x-svd-pt"></div>') + '<p class="fineprint">' + esc(t("sv.dg.src")) + "</p>" + notes();
    el.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-dn]"); if (!b || !SV.pickPartner) return; SV.pickPartner(b.dataset.dn); upd(); var p = $("x-panel"); if (p && p.scrollIntoView) p.scrollIntoView({ block: "nearest" }); });
    race(); upd();
  };
  document.addEventListener("sv:year", upd);
  // Methodology lists E.DATA.meta.sources; add the services sources once.
  try {
    var ms = E.DATA.meta && E.DATA.meta.sources;
    if (ms) (SV.load().meta.sources || []).forEach(function (s) { if (!ms.some(function (m) { return m.id === s.id && m.org === s.org; })) ms.push(s); });
  } catch (e) { /* the services data block is missing; methodology keeps its own list */ }
})();
