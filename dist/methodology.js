/* Methodology: sources, accounting rules, the input-output model, validation, live integrity checks,
   limitations and a glossary. Uses helpers from app.js (window.EconApp); all text through I18N keys 'meth.*'. */
(function () {
  "use strict";
  var E = window.EconApp; if (!E) return;
  var $ = E.$, esc = E.esc, t = E.t, nm = E.name, bdi = E.bdi, num = E.num, L = E.I18N, IO = E.IO, DATA = E.DATA;
  var tm = E.term; // mid-sentence term: Arabic keeps the English in parentheses
  // A term used as a heading or at the start of a sentence: capitalized in English.
  function term(k) { var s = E.term(k); return L.isRTL() ? s : s.charAt(0).toUpperCase() + s.slice(1); }
  function en(s) { return bdi(esc(s)); } // English values (org, dataset, table IDs, URLs) isolated left-to-right
  var SECS = ["sources", "rules", "model", "validation", "checks", "limits", "glossary"];

  /* ---------- live integrity checks: pure functions, run once on load ---------- */
  // Every node with children, every year: |Σ sign·child − parent| ≤ max(0.1, 0.5% of |parent|). Values in $ bn.
  function treeCheck(tree, key, fallbackY0) {
    if (!tree || !tree.nodes) return null;
    var y0 = tree.years ? tree.years[0] : fallbackY0, by = {}, kids = {}, out = { pass: 0, nflag: 0, flags: [] };
    tree.nodes.forEach(function (n) { by[n.id] = n; if (n.parent) (kids[n.parent] = kids[n.parent] || []).push(n); });
    Object.keys(kids).forEach(function (pid) {
      var p = by[pid], pv = p && p[key];
      if (!pv) return;
      pv.forEach(function (raw, i) {
        if (raw == null || isNaN(raw)) return;
        var v = +raw, s = 0, complete = true;
        kids[pid].forEach(function (c) {
          var cv = c[key] ? c[key][i] : null;
          if (cv == null || isNaN(cv)) complete = false; else s += (c.sign == null ? 1 : c.sign) * cv;
        });
        if (!complete) return;
        var gap = s - v;
        if (Math.abs(gap) <= Math.max(0.1, 0.005 * Math.abs(v)) + 1e-9) out.pass++; // epsilon: float sums of 1-decimal data
        else { out.nflag++; out.flags.push({ name: p.name, year: y0 + i, gap: gap }); }
      });
    });
    return out;
  }
  // Follow the Dollar: for $1 of every final demand item, Σ value added + imported inputs + imports for final use = $1,
  // within 0.01¢ (the published tables are rounded, so exact equality is not expected).
  function dollarCheck(items, trace) {
    var min = Infinity, max = -Infinity, bad = 0;
    items.forEach(function (it) { var c = trace(it, 1).check; min = Math.min(min, c); max = Math.max(max, c); if (Math.abs(c - 1) > 1e-4) bad++; });
    return { n: items.length, min: min, max: max, nflag: bad, pass: items.length - bad };
  }
  var CHECKS = {
    trees: [["gdp", treeCheck(DATA.gdpTree, "v")], ["pce", treeCheck(DATA.pceTree, "v")], ["gdi", treeCheck(DATA.gdiTree, "v")], ["ind", treeCheck(DATA.industryTree, "va", 1997)]],
    dollar: dollarCheck(E.ITEMS, E.trace)
  };

  /* ---------- sections ---------- */
  function sec(id, title, sub, body) {
    return '<section class="section" id="meth-' + id + '" tabindex="-1"><div class="head"><p class="head__eyebrow">' + esc(t("meth.nav." + id)) + "</p><h2>" + esc(title) + "</h2>" +
      (sub ? '<p class="head__sub">' + sub + "</p>" : "") + "</div>" + body + "</section>";
  }
  function card(h, body) { return "<div><h3>" + h + "</h3>" + body + "</div>"; }

  function sources() {
    var list = (DATA.meta && DATA.meta.sources) || [];
    var F = ["tables", "unit", "frequency", "scope", "classification", "observations", "vintage", "retrieved", "note"];
    function val(f, v) {
      if (Array.isArray(v)) return v.map(en).join(", ");
      if (typeof v === "number") return num(v);
      return en(v);
    }
    var cards = list.map(function (s) {
      var rows = F.filter(function (f) { return s[f] != null && s[f] !== ""; }).map(function (f) { return "<li>" + esc(t("meth.f." + f)) + ": " + val(f, s[f]) + "</li>"; }).join("");
      var link = s.url ? '<p><a class="link" href="' + esc(s.url) + '" target="_blank" rel="noopener" lang="en" dir="ltr">' + esc(E.trunc(String(s.url).replace(/^https?:\/\//, ""), 48)) + "</a></p>" : "";
      return card(en(s.org), '<p class="fineprint">' + esc(t("meth.f.dataset")) + "</p><p>" + en(s.dataset) + "</p><ul>" + rows + "</ul>" + link);
    }).join("");
    return sec("sources", t("meth.src.title", { n: list.length }), esc(t("meth.src.sub")), '<div class="cards">' + cards + "</div>");
  }

  function rules() {
    var v = {
      approaches: { exp: tm("expenditureApproach"), prod: tm("productionApproach"), inc: tm("incomeApproach"), va: tm("valueAdded"), gdp: tm("gdp") },
      gross: { go: term("grossOutput"), va: tm("valueAdded"), ii: tm("intermediateInputs") },
      final: { fd: term("finalDemand"), ii: tm("intermediateInputs") },
      imports: { imports: tm("imports"), va: tm("valueAdded") },
      fiscal: { cy: tm("calendarYear"), fy: tm("fiscalYear") },
      saar: { saar: tm("saar") },
      stocks: { stocks: term("stocks"), flows: term("flows") },
      real: { chained: tm("chained2017") },
      vintage: { io: tm("ioTables"), bridge: tm("pceBridge") }
    };
    var cards = Object.keys(v).map(function (k) { return card(esc(t("meth.r." + k + ".h")), "<p>" + esc(t("meth.r." + k + ".b", v[k])) + "</p>"); }).join("");
    return sec("rules", t("meth.rules.title"), "", '<div class="cards">' + cards + "</div>");
  }

  function model() {
    var rows = [
      ["B = U / g", t("meth.m.B", { use: tm("useTable") })],
      ["D = V / q", t("meth.m.D", { ms: term("marketShares") })],
      ["m = imports / (output + imports − exports)", t("meth.m.m")],
      ["B<sub>d</sub> = (1 − m) B", t("meth.m.Bd")],
      ["TR<sub>d</sub> = D (I − B<sub>d</sub> D)<sup>−1</sup>", t("meth.m.TR", { tr: term("totalRequirements"), leontief: tm("leontief") })],
      ["value added = va · x", t("meth.m.va", { va: term("valueAdded") })],
      ["imported inputs = mi · x", t("meth.m.mi")]
    ].map(function (r) { return '<tr><th scope="row">' + bdi(r[0]) + '</th><td data-label="' + esc(t("meth.m.col.means")) + '">' + esc(r[1]) + "</td></tr>"; }).join("");
    var table = '<div class="table-wrap"><table><thead><tr><th scope="col">' + esc(t("meth.m.col.formula")) + '</th><th scope="col">' + esc(t("meth.m.col.means")) + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>";
    var br = tm("pceBridge"), assume = ["a1", "a2", "a3", "a4"].map(function (k) { return "<li>" + esc(t("meth.m." + k, { bridge: br })) + "</li>"; }).join("");
    var aside = '<div class="aside"><h3>' + esc(t("meth.m.assumeHead")) + '</h3><p class="fineprint">' + esc(t("meth.m.assumeSub")) + '</p><div class="prose"><ul>' + assume + "</ul></div></div>";
    return sec("model", t("meth.m.title"), t("meth.m.sub", { formula: bdi("x = (I − A)<sup>−1</sup> y") }), table + '<p class="fineprint">' + esc(t("meth.m.split")) + "</p>" + aside);
  }

  function dollars(v) { return bdi("$" + v.toFixed(6)); }
  function validation() {
    var V = IO.validation || {}, d = V.maxAbsDiffVsPublishedIxCTotalRequirements;
    var diff = d == null ? "—" : bdi(d !== 0 && Math.abs(d) < 1e-3 ? d.toExponential(2) : d.toPrecision(3));
    var stat = function (f, l) { return '<div class="stat"><span class="stat__fig">' + f + '</span><span class="stat__label">' + esc(l) + "</span></div>"; };
    var mm = function (v) { return v == null ? "—" : dollars(v); };
    return sec("validation", t("meth.v.title"), "",
      '<section class="stats">' + stat(diff, t("meth.v.maxDiff", { tr: tm("totalRequirements") })) + stat(mm(V.perDollarAccountingMin), t("meth.v.min")) + stat(mm(V.perDollarAccountingMax), t("meth.v.max")) + "</section>" +
      '<p class="fineprint">' + esc(t("meth.v.note")) + "</p>");
  }

  // Gaps near the $0.1 bn tolerance need two decimals; large ones use the app's bn/tn format.
  function gapFmt(g) {
    if (Math.abs(g) >= 100) return E.bn(g);
    var f = L.fmtNum(Math.abs(g), 2), s = g < 0 ? "−" : "";
    return L.isRTL() ? L.fmtNum(g, 2) + " " + t("unit.bn") : s + "$" + f + " " + t("unit.bn");
  }
  function chip(c) {
    return c.nflag ? '<span class="chip chip--solid">' + esc(t("meth.c.flag", { n: num(c.nflag) })) + "</span>" : '<span class="chip">' + esc(t("meth.c.ok")) + "</span>";
  }
  function checks() {
    var flags = [];
    var rows = CHECKS.trees.map(function (tr) {
      var c = tr[1], label = esc(t("meth.c." + tr[0]));
      if (!c) return '<li><span class="checklist__item">' + label + '</span><span class="chip">' + esc(t("meth.c.absent")) + "</span></li>";
      c.flags.forEach(function (f) { flags.push({ tree: tr[0], f: f }); });
      return '<li><span class="checklist__item">' + label + "<small>" + t("meth.c.counts", { pass: num(c.pass), flag: num(c.nflag) }) + "</small></span>" + chip(c) + "</li>";
    }).join("");
    var D = CHECKS.dollar;
    rows += '<li><span class="checklist__item">' + esc(t("meth.c.dollar", { n: num(D.n) })) + "<small>" + t("meth.c.range", { min: dollars(D.min), max: dollars(D.max) }) + "</small></span>" + chip(D) + "</li>";
    // One row per flagged item: its largest gap across years, largest first.
    var best = {};
    flags.forEach(function (x) { var k = x.tree + "|" + x.f.name; if (!best[k] || Math.abs(x.f.gap) > Math.abs(best[k].f.gap)) best[k] = x; });
    flags = Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return Math.abs(b.f.gap) - Math.abs(a.f.gap); });
    var col = function (k) { return esc(t("meth.c.col." + k)); };
    var top = flags.slice(0, 10).map(function (x) {
      return '<tr><th scope="row">' + esc(nm(x.f.name)) + '</th><td data-label="' + col("tree") + '">' + esc(t("meth.c." + x.tree)) + '</td><td data-label="' + col("year") + '">' + bdi(x.f.year) +
        '</td><td class="num" data-label="' + col("gap") + '">' + gapFmt(x.f.gap) + "</td></tr>";
    }).join("");
    var table = top ? '<div class="table-wrap"><table><caption>' + esc(t("meth.c.flagHead", { n: num(Math.min(10, flags.length)) })) + '</caption><thead><tr><th scope="col">' + col("item") + '</th><th scope="col">' + col("tree") +
      '</th><th scope="col">' + col("year") + '</th><th scope="col">' + col("gap") + "</th></tr></thead><tbody>" + top + "</tbody></table></div>" : '<p class="fineprint">' + esc(t("meth.c.none")) + "</p>";
    return sec("checks", t("meth.c.title"), esc(t("meth.c.sub")), '<ul class="checklist">' + rows + "</ul>" + table);
  }

  function limits() {
    var missing = ["state", "partners", "federal", "jobs"].map(function (k) { return "<li>" + esc(t("meth.l." + k)) + "</li>"; }).join("");
    return sec("limits", t("meth.l.title"), "", '<div class="cards">' + card(esc(t("meth.l.missingHead")), "<ul>" + missing + "</ul>") +
      card(esc(t("meth.l.detailHead")), "<p>" + esc(t("meth.l.io", { io: term("ioTables") })) + "</p><p>" + esc(t("meth.l.pce")) + "</p>") + "</div>");
  }

  function glossary() {
    var G = [
      ["gdp", term("gdp")], ["realNominal", t("meth.g.pair", { a: term("realGdp"), b: tm("nominalGdp") })], ["valueAdded", term("valueAdded")], ["grossOutput", term("grossOutput")],
      ["intermediateInputs", term("intermediateInputs")], ["finalDemand", term("finalDemand")], ["pce", term("pce")],
      ["gpdi", t("meth.g.or", { a: term("gpdi"), b: tm("capitalFormation") })], ["ioTables", term("ioTables")], ["multipliers", term("multipliers")],
      ["importsExports", term("imports") + " / " + term("exports")], ["inflation", term("inflation")], ["fiscalDeficit", term("fiscalDeficit")], ["nationalDebt", term("nationalDebt")]
    ];
    return sec("glossary", t("meth.g.title"), "", '<div class="cards">' + G.map(function (g) { return card(esc(g[1]), "<p>" + esc(t("meth.g." + g[0])) + "</p>"); }).join("") + "</div>");
  }

  /* ---------- view and panel ---------- */
  function jump(e) {
    var a = e.target.closest("[data-jump]"); if (!a) return;
    e.preventDefault(); // keep the route hash; scroll to the section instead
    var s = document.getElementById(a.dataset.jump); if (!s) return;
    s.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    s.focus({ preventScroll: true });
  }
  function view(el) {
    var sub = SECS.map(function (id) { return '<a class="btn" href="#methodology" data-jump="meth-' + id + '">' + esc(t("meth.nav." + id)) + "</a>"; }).join("");
    el.innerHTML = '<section class="section"><div class="head"><p class="head__eyebrow">' + esc(t("meth.eyebrow")) + "</p><h2>" + esc(t("meth.title")) + '</h2><p class="head__sub">' + esc(t("meth.sub")) + "</p></div>" +
      '<nav class="x-amounts" aria-label="' + esc(t("meth.jump")) + '">' + sub + "</nav></section>" +
      sources() + rules() + model() + validation() + checks() + limits() + glossary();
    el.querySelector("nav.x-amounts").addEventListener("click", jump);
    panel();
  }
  function panel() {
    var rows = CHECKS.trees.map(function (tr) {
      var c = tr[1];
      return '<div class="x-row"><span>' + esc(t("meth.c." + tr[0])) + "</span><b>" + (c ? (c.nflag ? "⚠ " + num(c.nflag) : "✓ " + num(c.pass)) : "—") + "</b></div>";
    }).join("") + '<div class="x-row"><span>' + esc(t("meth.c.dollar", { n: num(CHECKS.dollar.n) })) + "</span><b>" + (CHECKS.dollar.nflag ? "⚠ " + num(CHECKS.dollar.nflag) : "✓ " + num(CHECKS.dollar.pass)) + "</b></div>";
    $("x-panel").innerHTML = '<p class="x-sub">' + esc(t("nav.methodology")) + "</p><h3>" + esc(t("meth.nav.checks")) + '</h3><p class="fineprint">' + esc(t("meth.c.panel")) + '</p><div class="x-rows">' + rows + "</div>" +
      '<p><a class="btn" href="#methodology" data-jump="meth-checks">' + esc(t("meth.nav.checks")) + "</a></p>";
    $("x-panel").querySelector("[data-jump]").addEventListener("click", jump);
  }

  E.register("methodology", view);
})();
