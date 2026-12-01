/* History & Compare: GDP, consumer spending and industry structure across chosen years, and the biggest movers between two.
   Uses helpers from app.js (window.EconApp); all text through I18N keys 'hist.*' (English + formal Arabic). */
(function () {
  "use strict";
  var E = window.EconApp; if (!E) return;
  var $ = E.$, esc = E.esc, bn = E.bn, pct = E.pct, num = E.num, state = E.state, t = E.t, nm = E.name, L = E.I18N;

  /* ---------- strings ---------- */
  [
    ["hist.eyebrow", "History & Compare · {years}", "التطور التاريخي والمقارنة · {years}"],
    ["hist.title", "How the mix of the US economy has shifted.", "كيف تغيّر تركيب الاقتصاد الأمريكي عبر السنين."],
    ["hist.sub", "Pick up to four years from {range} and compare them side by side.", "اختر ما يصل إلى أربع سنوات من الفترة {range} لمقارنتها جنبًا إلى جنب."],
    ["hist.years", "Years to compare", "السنوات المختارة للمقارنة"], ["hist.remove", "Remove {year}", "إزالة عام {year}"], ["hist.add", "Add a year", "إضافة سنة"],
    ["hist.max", "Four years at most; remove one to add another.", "الحد الأقصى أربع سنوات؛ أزِل سنة لإضافة أخرى."],
    ["hist.mode", "Consumer spending in", "وحدة قياس الإنفاق الاستهلاكي"], ["hist.nominal", "Current dollars", "الدولارات الجارية"],
    ["hist.real", "Real, chained 2017 dollars", "الدولارات الحقيقية المتسلسلة لعام 2017"],
    ["hist.realStart", "Real detail by category begins in {year}, so real growth is measured from {year} at the earliest.", "تبدأ البيانات الحقيقية المفصّلة حسب الفئة في عام {year}، ولذلك يُقاس النمو الحقيقي ابتداءً من عام {year} على أبعد تقدير."],
    ["hist.gdpTitle", "What GDP was spent on, year by year.", "أوجه إنفاق الناتج المحلي الإجمالي في كل سنة."],
    ["hist.gdpSub", "Each component as a share of GDP, with its value in current dollars. Imports are subtracted, so they show as negative.", "كل مكوّن بوصفه حصة من الناتج المحلي الإجمالي، مع قيمته بالدولارات الجارية. وتُطرح الواردات، ولذلك تظهر بقيم سالبة."],
    ["hist.component", "Component", "المكوّن"], ["hist.gdpRow", "GDP", "الناتج المحلي الإجمالي"], ["hist.category", "Category", "الفئة"], ["hist.sector", "Sector", "القطاع"],
    ["hist.pceTitle", "How consumer spending is divided, year by year.", "كيف يتوزع الإنفاق الاستهلاكي الشخصي في كل سنة."],
    ["hist.pceSub", "The {n} categories one level below durable goods, nondurable goods and household services, as a share of personal consumption expenditures.", "الفئات الـ{n} الواقعة مباشرة تحت السلع المعمّرة والسلع غير المعمّرة والخدمات المنزلية، بوصفها حصة من نفقات الاستهلاك الشخصي."],
    ["hist.pceSubReal", "Real growth of each category since {year}, as a multiple of its {year} level in chained 2017 dollars.", "النمو الحقيقي لكل فئة منذ عام {year}، مضاعِفًا لمستواها في عام {year} بالدولارات المتسلسلة لعام 2017."],
    ["hist.realNote", "Shares are switched off in real terms: chained-dollar components are not additive, so they do not sum to their total. Only real growth, as a ratio, is shown.", "عُطّلت الحصص بالقيم الحقيقية، لأن المكوّنات المقيسة بالدولارات المتسلسلة غير قابلة للجمع ولا يساوي مجموعها الإجمالي. ولذلك يُعرض النمو الحقيقي فقط في صورة نسبة."],
    ["hist.indTitle", "Which industries produce GDP, year by year.", "أيّ الصناعات تُنتج الناتج المحلي الإجمالي في كل سنة."],
    ["hist.indSub", "Value added of each private-industry sector, and of government, as a share of GDP.", "القيمة المضافة لكل قطاع من قطاعات الصناعات الخاصة وللحكومة، بوصفها حصة من الناتج المحلي الإجمالي."],
    ["hist.movTitle", "The biggest movers between two years.", "أكبر التحولات بين سنتين."],
    ["hist.movSub", "Ranked by the change in share, in percentage points. Select an item to open it.", "مرتّبة حسب التغيّر في الحصة بالنقاط المئوية. اختر أي بند لعرضه."],
    ["hist.movSubReal", "Consumer spending is ranked by real growth; industries by the change in their share of GDP. Select an item to open it.", "رُتّب الإنفاق الاستهلاكي حسب النمو الحقيقي، والصناعات حسب التغيّر في حصتها من الناتج المحلي الإجمالي. اختر أي بند لعرضه."],
    ["hist.from", "From", "من"], ["hist.to", "To", "إلى"], ["hist.same", "Pick two different years.", "اختر سنتين مختلفتين."],
    ["hist.pceMov", "Consumer spending categories, as a share of PCE", "فئات الإنفاق الاستهلاكي، بوصفها حصة من نفقات الاستهلاك الشخصي"],
    ["hist.pceMovReal", "Consumer spending categories, real growth {from} to {to}", "فئات الإنفاق الاستهلاكي، النمو الحقيقي من {from} إلى {to}"],
    ["hist.gainers", "Top {n} gainers", "أكثر {n} بنود اكتسابًا للحصة"], ["hist.losers", "Top {n} losers", "أكثر {n} بنود فقدانًا للحصة"],
    ["hist.fastest", "Fastest real growth", "الأسرع نموًا بالقيم الحقيقية"], ["hist.slowest", "Slowest real growth", "الأبطأ نموًا بالقيم الحقيقية"],
    ["hist.colItem", "Item", "البند"], ["hist.colShare", "Share {year}", "الحصة {year}"], ["hist.colChange", "Change", "التغيّر"],
    ["hist.colMult", "Nominal growth", "النمو الاسمي"], ["hist.colReal", "Real growth", "النمو الحقيقي"],
    ["hist.pp", "{v} pp", "{v} نقطة مئوية"], ["hist.in", "in {name}", "ضمن {name}"],
    ["hist.notesTitle", "About these comparisons", "ملاحظات حول هذه المقارنات"],
    ["hist.note1", "All history here comes from a single vintage, BEA's 2026 annual update, so no vintages are mixed.", "جميع البيانات التاريخية هنا مأخوذة من إصدار واحد، هو التحديث السنوي لعام 2026 الصادر عن مكتب التحليل الاقتصادي (BEA)، فلا خلط بين الإصدارات."],
    ["hist.note2", "Earlier published estimates for the same years differed, because BEA revises past years in each update.", "وقد اختلفت التقديرات المنشورة سابقًا للسنوات نفسها، لأن المكتب يُنقّح السنوات الماضية في كل تحديث."],
    ["hist.note3", "Growth multiples are nominal, in current dollars, unless marked real.", "مضاعفات النمو اسمية بالدولارات الجارية، ما لم يُذكر أنها حقيقية."],
    ["hist.panelHead", "Comparing", "المقارنة"], ["hist.indMov", "Industries, as a share of GDP", "الصناعات، بوصفها حصة من الناتج المحلي الإجمالي"],
    ["hist.panelBody", "Movers compare {from} with {to}. Select an item in the movers to open it in Consumption or Industries.", "تقارن جداول التحولات بين {from} و{to}. اختر أي بند فيها لعرضه في قسم الاستهلاك أو الصناعات."]
  ].forEach(function (r) { L.DICT.en[r[0]] = r[1]; L.DICT.ar[r[0]] = r[2]; });

  /* ---------- data model ---------- */
  var G = E.DATA.gdpTree, GY0 = G.years[0], gBy = {};
  G.nodes.forEach(function (n) { gBy[n.id] = n; });
  function gSign(n) { var s = 1; while (n) { s *= n.sign == null ? 1 : n.sign; n = gBy[n.parent]; } return s; }
  function gVal(id, y) { var n = gBy[id], x = n ? n.v[y - GY0] : null; return x == null ? null : x * gSign(n); }
  var GCOMP = ["DPCERC", "A006RC", "A822RC", "B020RC", "B021RC"];

  var P = E.DATA.pceTree, PY0 = P.years[0], PY1 = P.years[1], pBy = {}, pKids = {};
  P.nodes.forEach(function (n) { pBy[n.id] = n; if (n.parent) (pKids[n.parent] = pKids[n.parent] || []).push(n); });
  function pk(id) { return (pKids[id] || []).filter(function (c) { return !c.crossListed && !(c.sign < 0); }); }
  function pv(n, y, real) { var a = real ? n.real : n.v, x = a ? a[y - PY0] : null; return x == null ? null : x; }
  function depth(n) { var d = 0; while (n && n.parent) { d++; n = pBy[n.parent]; } return d; }
  var PROOT = pBy.DPCERC, HH = pk("DSERRC").filter(function (c) { return /household/i.test(c.name); })[0];
  var CATS = ["DDURRC", "DNDGRC"].concat(HH ? [HH.id] : []).reduce(function (o, id) { return o.concat(pk(id)); }, []);
  // Movers leave out "Less:" items, anything below them, and the gross figures they are netted from (not shares of PCE).
  function netted(n) { for (; n; n = pBy[n.parent]) if (n.sign < 0 || (pKids[n.parent] || []).some(function (s) { return s.sign < 0; })) return true; return false; }
  var PMOV = P.nodes.filter(function (n) { return n.parent && !n.crossListed && depth(n) <= 4 && !netted(n); });
  var RY0 = Math.min.apply(null, CATS.map(function (n) { var i = (n.real || []).findIndex(function (x) { return x != null; }); return i < 0 ? PY1 : PY0 + i; }));

  var T = E.DATA.industryTree, IY0 = 1997, iBy = {}, iKids = {};
  T.nodes.forEach(function (n) { iBy[n.id] = n; if (n.parent) (iKids[n.parent] = iKids[n.parent] || []).push(n); });
  function iv(n, y) { var x = n.va ? n.va[y - IY0] : null; return x == null || isNaN(x) ? null : +x; }
  var byName = function (s) { return T.nodes.filter(function (n) { return n.name === s; })[0]; };
  var PRIV = byName("Private industries"), GOV = byName("Government");
  var SECT = (PRIV ? iKids[PRIV.id] || [] : []).concat(GOV ? [GOV] : []);
  var IMOV = T.nodes.filter(function (n) { return /^published summary/.test(n.level || ""); });

  var YMIN = Math.max(PY0, IY0), YMAX = Math.min(PY1, G.years[1]);
  function clampY(y) { return Math.min(YMAX, Math.max(YMIN, y)); }
  if (!state.histYears) state.histYears = [2000, 2010, 2020, 2025].map(clampY).filter(function (y, i, a) { return a.indexOf(y) === i; });
  state.histFrom = state.histFrom || clampY(2000); state.histTo = state.histTo || clampY(2025);
  state.histMode = state.histMode || "nominal";

  /* ---------- pieces ---------- */
  function cell(label, html) { return '<td data-label="' + esc(label) + '">' + html + "</td>"; }
  // A bar placed with inset-inline-start, so it grows from the inline start and mirrors in RTL; negatives grow back from the zero line.
  function bar(v, lo, hi) {
    if (v == null) return "";
    var span = (hi - lo) || 1, zero = -lo / span * 100, w = Math.abs(v) / span * 100, s = v >= 0 ? zero : zero - w;
    return '<span class="x-bar__track" aria-hidden="true" style="display:block;height:8px;margin-top:6px;--zero:' + zero.toFixed(2) + '%"><span class="x-bar__fill' + (v < 0 ? " is-neg" : "") +
      '" style="inset-inline-start:' + s.toFixed(2) + "%;width:" + w.toFixed(2) + '%"></span></span>';
  }
  function mult(r) { return r == null || !isFinite(r) ? "—" : '<bdi dir="ltr">×' + num(r, 2) + "</bdi>"; }
  function change(pp) {
    var v = esc(t("hist.pp", { v: num(Math.abs(pp), 2) }));
    return pp >= 0 ? '<span class="x-up">▲ ' + v + "</span>" : '<span class="x-down">▼ ' + v + "</span>";
  }
  // rows: [{label html, vals per year: share or null, sub html per year}]
  function compTable(first, rows, years) {
    var all = []; rows.forEach(function (r) { r.vals.forEach(function (v) { if (v != null) all.push(v); }); });
    var lo = Math.min.apply(null, all.concat(0)), hi = Math.max.apply(null, all.concat(0));
    var head = '<th scope="col">' + esc(first) + "</th>" + years.map(function (y) { return '<th scope="col">' + y + "</th>"; }).join("");
    var body = rows.map(function (r) {
      return '<tr><th scope="row">' + r.label + "</th>" + years.map(function (y, k) {
        var v = r.vals[k];
        return cell(String(y), (r.text ? r.text[k] : "<b>" + pct(v) + "</b>") + (r.sub ? '<small style="display:block;color:var(--text-secondary)">' + r.sub[k] + "</small>" : "") + (r.noBar ? "" : bar(v, lo, hi)));
      }).join("") + "</tr>";
    }).join("");
    return '<div class="table-wrap"><table><thead><tr>' + head + "</tr></thead><tbody>" + body + "</tbody></table></div>";
  }
  function itemLink(kind, n, par) {
    return '<a class="link" href="#' + (kind === "pce" ? "consumption" : "industries") + '" data-go="' + kind + '" data-id="' + esc(n.id) + '">' + esc(nm(n.name)) + "</a>" +
      (par ? "<small>" + esc(t("hist.in", { name: nm(par.name) })) + "</small>" : "");
  }
  function movTable(cap, list, kind, by, real, F, To) {
    if (!list.length) return "";
    var cols = real ? [t("hist.colItem"), t("hist.colReal")] : [t("hist.colItem"), t("hist.colShare", { year: F }), t("hist.colShare", { year: To }), t("hist.colChange"), t("hist.colMult")];
    var rows = list.map(function (r) {
      var c = '<tr><th scope="row">' + itemLink(kind, r.n, by[r.n.parent]) + "</th>";
      if (real) return c + cell(cols[1], mult(r.m)) + "</tr>";
      return c + cell(cols[1], pct(r.a, 2)) + cell(cols[2], pct(r.b, 2)) + cell(cols[3], change(r.d)) + cell(cols[4], mult(r.m)) + "</tr>";
    }).join("");
    return '<div class="table-wrap"><table><caption>' + esc(cap) + "</caption><thead><tr>" + cols.map(function (h) { return '<th scope="col">' + esc(h) + "</th>"; }).join("") +
      "</tr></thead><tbody>" + rows + "</tbody></table></div>";
  }
  function movers(nodes, get, total, F, To) { // share change in percentage points, plus the nominal multiple
    var out = [];
    nodes.forEach(function (n) {
      var a0 = get(n, F), b0 = get(n, To), ta = total(F), tb = total(To);
      if (a0 == null || b0 == null || !ta || !tb) return;
      out.push({ n: n, a: a0 / ta, b: b0 / tb, d: (b0 / tb - a0 / ta) * 100, m: a0 > 0 ? b0 / a0 : null });
    });
    out.sort(function (x, y) { return y.d - x.d; });
    return { up: out.filter(function (r) { return r.d > 0; }).slice(0, 8), down: out.filter(function (r) { return r.d < 0; }).reverse().slice(0, 8) };
  }
  function realMovers(F, To) {
    var out = [];
    PMOV.forEach(function (n) { var a = pv(n, F, true), b = pv(n, To, true); if (a > 0 && b != null) out.push({ n: n, m: b / a }); });
    out.sort(function (x, y) { return y.m - x.m; });
    return { up: out.slice(0, 8), down: out.slice(Math.max(8, out.length - 8)).reverse() };
  }
  function yearOptions(sel, skip) {
    var o = ""; for (var y = YMAX; y >= YMIN; y--) if (!skip || skip.indexOf(y) < 0) o += '<option value="' + y + '"' + (y === sel ? " selected" : "") + ">" + y + "</option>";
    return o;
  }

  /* ---------- view ---------- */
  function view(el) {
    var ys = state.histYears.slice().sort(function (a, b) { return a - b; }), real = state.histMode === "real", F = state.histFrom, To = state.histTo;
    var list = ys.map(function (y) { return String(y); }).join(L.isRTL() ? "، " : ", ");
    var chips = ys.map(function (y) { return '<button class="btn" type="button" data-rm="' + y + '" aria-label="' + esc(t("hist.remove", { year: y })) + '"' + (ys.length < 2 ? " disabled" : "") + ">" + y + ' <span aria-hidden="true">✕</span></button>'; }).join("");
    var add = ys.length < 4 ? '<select class="x-field" id="h-add" aria-label="' + esc(t("hist.add")) + '"><option value="">' + esc(t("hist.add")) + "</option>" + yearOptions(null, ys) + "</select>"
      : '<span class="fineprint">' + esc(t("hist.max")) + "</span>";
    var mode = '<div class="x-amounts" role="group" aria-label="' + esc(t("hist.mode")) + '"><span class="fineprint">' + esc(t("hist.mode")) + "</span>" +
      ["nominal", "real"].map(function (m) { return '<button class="btn" type="button" data-mode="' + m + '" aria-pressed="' + (state.histMode === m) + '">' + esc(t("hist." + m)) + "</button>"; }).join("") + "</div>";

    // GDP composition
    var gRows = [{ label: "<b>" + esc(t("hist.gdpRow")) + "</b>", vals: ys.map(function () { return null; }), text: ys.map(function (y) { return "<b>" + bn(E.gdp(y)) + "</b>"; }), noBar: true }]
      .concat(GCOMP.map(function (id) {
        return { label: esc(t("overview.comp." + id)), vals: ys.map(function (y) { var g = E.gdp(y), v = gVal(id, y); return g && v != null ? v / g : null; }), sub: ys.map(function (y) { return bn(gVal(id, y)); }) };
      }));
    // Consumer spending composition
    var base = Math.max(ys[0], RY0), Fr = Math.max(F, RY0), pRows = CATS.map(function (n) {
      var par = pBy[n.parent], label = esc(nm(n.name)) + "<small>" + esc(nm(par.name)) + "</small>";
      if (real) return { label: label, vals: ys.map(function () { return null; }), noBar: true, text: ys.map(function (y) { var a = pv(n, base, true), b = pv(n, y, true); return "<b>" + mult(a > 0 && b != null ? b / a : null) + "</b>"; }) };
      return { label: label, vals: ys.map(function (y) { var v = pv(n, y), tot = pv(PROOT, y); return v != null && tot ? v / tot : null; }), sub: ys.map(function (y) { return bn(pv(n, y)); }) };
    });
    // Industry structure
    var iRows = SECT.map(function (n) {
      return { label: esc(nm(n.name)), vals: ys.map(function (y) { var v = iv(n, y), g = E.gdp(y); return v != null && g ? v / g : null; }), sub: ys.map(function (y) { return bn(iv(n, y)); }) };
    });
    // Movers
    var movHtml;
    if (F === To) movHtml = '<p class="fineprint">' + esc(t("hist.same")) + "</p>";
    else {
      var pm = real ? realMovers(Fr, To) : movers(PMOV, function (n, y) { return pv(n, y); }, function (y) { return pv(PROOT, y); }, F, To);
      var im = movers(IMOV, iv, E.gdp, F, To);
      movHtml = "<h3>" + esc(real ? t("hist.pceMovReal", { from: Fr, to: To }) : t("hist.pceMov")) + "</h3>" +
        movTable(t(real ? "hist.fastest" : "hist.gainers", { n: pm.up.length }), pm.up, "pce", pBy, real, F, To) +
        movTable(t(real ? "hist.slowest" : "hist.losers", { n: pm.down.length }), pm.down, "pce", pBy, real, F, To) +
        "<h3>" + esc(t("hist.indMov")) + "</h3>" +
        movTable(t("hist.gainers", { n: im.up.length }), im.up, "ind", iBy, false, F, To) + movTable(t("hist.losers", { n: im.down.length }), im.down, "ind", iBy, false, F, To);
    }
    var realNote = real ? '<p class="fineprint">' + esc(t("hist.realNote") + " " + t("hist.realStart", { year: RY0 })) + "</p>" : "";

    el.innerHTML =
      '<section class="section"><div class="head"><p class="head__eyebrow">' + esc(t("hist.eyebrow", { years: list })) + "</p><h2>" + esc(t("hist.title")) +
      '</h2><p class="head__sub">' + esc(t("hist.sub", { range: L.fmtRange(YMIN, YMAX) })) + '</p></div><div class="x-controls"><div class="x-amounts" role="group" aria-label="' +
      esc(t("hist.years")) + '"><span class="fineprint">' + esc(t("hist.years")) + "</span>" + chips + add + "</div>" + mode + "</div></section>" +
      '<section class="section"><div class="head"><h2>' + esc(t("hist.gdpTitle")) + '</h2><p class="head__sub">' + esc(t("hist.gdpSub")) + "</p></div>" + compTable(t("hist.component"), gRows, ys) + "</section>" +
      '<section class="section"><div class="head"><h2>' + esc(t("hist.pceTitle")) + '</h2><p class="head__sub">' + esc(real ? t("hist.pceSubReal", { year: base }) : t("hist.pceSub", { n: CATS.length })) + "</p></div>" + realNote + compTable(t("hist.category"), pRows, ys) + "</section>" +
      '<section class="section"><div class="head"><h2>' + esc(t("hist.indTitle")) + '</h2><p class="head__sub">' + esc(t("hist.indSub")) + "</p></div>" + compTable(t("hist.sector"), iRows, ys) + "</section>" +
      '<section class="section"><div class="head"><h2>' + esc(t("hist.movTitle")) + '</h2><p class="head__sub">' + esc(t(real ? "hist.movSubReal" : "hist.movSub")) + '</p></div><div class="x-amounts">' +
      '<label class="fineprint" for="h-from">' + esc(t("hist.from")) + '</label><select class="x-field" id="h-from">' + yearOptions(F) + '</select><label class="fineprint" for="h-to">' + esc(t("hist.to")) +
      '</label><select class="x-field" id="h-to">' + yearOptions(To) + "</select></div>" + realNote + movHtml + "</section>" +
      '<section class="section"><div class="aside"><h3>' + esc(t("hist.notesTitle")) + "</h3><ul><li>" + esc(t("hist.note1")) + "</li><li>" + esc(t("hist.note2")) + "</li><li>" + esc(t("hist.note3")) + "</li></ul></div></section>";

    var again = function () { view(el); };
    el.querySelectorAll("[data-rm]").forEach(function (b) { b.addEventListener("click", function () { if (state.histYears.length > 1) state.histYears = state.histYears.filter(function (y) { return y !== +b.dataset.rm; }); again(); }); });
    if ($("h-add")) $("h-add").addEventListener("change", function () { var y = +this.value; if (y && state.histYears.length < 4 && state.histYears.indexOf(y) < 0) state.histYears.push(y); again(); });
    el.querySelectorAll("[data-mode]").forEach(function (b) { b.addEventListener("click", function () { state.histMode = b.dataset.mode; again(); }); });
    $("h-from").addEventListener("change", function () { state.histFrom = +this.value; again(); });
    $("h-to").addEventListener("change", function () { state.histTo = +this.value; again(); });
    el.querySelectorAll("[data-go]").forEach(function (a) {
      a.addEventListener("click", function () { // same state the Consumption and Industries views read
        var id = a.dataset.id, yr = Math.max(F, To);
        if (a.dataset.go === "pce") { state.pceSel = id; state.pce = pk(id).length ? id : pBy[id].parent; }
        else { state.indSel = id; state.indView = (iKids[id] || []).length ? id : (iBy[id].parent || "IND001"); }
        state.year = yr; if (E.yearSelect) E.yearSelect.value = String(yr);
      });
    });
    $("x-panel").innerHTML = '<p class="x-sub">' + esc(t("hist.panelHead")) + "</p><h3>" + esc(list) + '</h3><p class="fineprint">' + esc(t("hist.panelBody", { from: F, to: To })) + "</p>";
  }
  E.register("history", view);
})();
