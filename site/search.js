/* Global search across the Explorer: header combobox, a lazy bilingual index, grouped results.
   Uses window.EconApp (app.js), E.ST / E.TR loaders (states.js, trade.js); text via I18N keys 'srch.*'. */
(function () {
  "use strict"; var E = window.EconApp, L = E && E.I18N; if (!E || !L) return;
  var D = E.DATA, S = E.state, esc = E.esc, fold = E.fold, t = E.t;
  [["srch.label", "Search the Explorer", "البحث في المستكشف"],
   ["srch.placeholder", "Search the economy — categories, industries, states, countries, products…", "ابحث في الاقتصاد — الفئات، والصناعات، والولايات، والدول، والمنتجات…"],
   ["srch.suggested", "Suggested searches", "عمليات بحث مقترحة"], ["srch.recent", "Recent searches", "عمليات البحث الأخيرة"],
   ["srch.none", "No results for “{q}”.", "لا توجد نتائج مطابقة لـ «{q}»."],
   ["srch.noneHint", "Check the spelling, try a code such as 334, HS 85 or CA, or search in the other language: English and Arabic names both match.", "يُرجى التحقق من الإملاء، أو تجربة رمز مثل 334 أو HS 85 أو CA، أو البحث باللغة الأخرى؛ إذ تُطابَق الأسماء العربية والإنجليزية معًا."],
   ["srch.count", "{n} results", "عدد النتائج: {n}"], ["srch.close", "Close", "إغلاق"], ["srch.shortcut", "Shortcut: / or Ctrl+K", "اختصار لوحة المفاتيح: / أو Ctrl+K"],
   ["srch.v.gdp", "GDP", "الناتج المحلي"], ["srch.v.va", "value added", "القيمة المضافة"], ["srch.v.trade", "total trade", "إجمالي التجارة"],
   ["srch.v.spent", "spending", "الإنفاق"], ["srch.v.output", "gross output", "الناتج الإجمالي"]
  ].forEach(function (r) { L.DICT.en[r[0]] = r[1]; L.DICT.ar[r[0]] = r[2]; });
  var TYPES = [["sec", "Sections", "الأقسام", "Section", "قسم"], ["gdp", "GDP components", "مكونات الناتج المحلي الإجمالي", "GDP", "الناتج"],
    ["pce", "Consumer spending", "فئات الإنفاق الاستهلاكي", "Spending", "إنفاق"], ["inc", "Income components", "مكونات الدخل", "Income", "دخل"],
    ["ind", "Industries", "الصناعات", "Industry", "صناعة"], ["io", "I-O industries", "صناعات جداول المدخلات والمخرجات", "I-O industry", "صناعة م-م"],
    ["com", "I-O commodities", "سلع جداول المدخلات والمخرجات", "Commodity", "سلعة"], ["item", "Follow the Dollar items", "بنود تتبُّع الدولار", "Dollar item", "بند إنفاق"],
    ["st", "States", "الولايات", "State", "ولاية"], ["ptr", "Trade partners", "الشركاء التجاريون", "Partner", "شريك"],
    ["reg", "Trade regions", "المناطق والتكتلات التجارية", "Region", "منطقة"], ["hs", "Products (HS chapters)", "المنتجات (فصول النظام المنسق)", "HS chapter", "فصل منسق"],
    ["head", "Headline indicators", "المؤشرات الرئيسية", "Indicator", "مؤشر"], ["gloss", "Glossary", "مسرد المصطلحات", "Term", "مصطلح"]];
  TYPES.forEach(function (r) { L.DICT.en["srch.t." + r[0]] = r[1]; L.DICT.ar["srch.t." + r[0]] = r[2]; L.DICT.en["srch.c." + r[0]] = r[3]; L.DICT.ar["srch.c." + r[0]] = r[4]; });
  var SUGGEST = ["Semiconductors", "Texas", "China", "Restaurants", "Health care", "الصين"], RECENT = [];

  /* ---------- index, built on first use ---------- */ var IDX = null;
  // Everyday words for official names, matched like a word prefix in either language.
  var ALIAS = { "Food services": "restaurants dining مطاعم", "Purchased meals and beverages": "restaurants dining eating out مطاعم", "Food services and drinking places": "restaurants bars مطاعم",
    "Meals at limited service eating places": "fast food restaurants مطاعم", "Semiconductor and other electronic component manufacturing": "chips microchips semiconductors رقائق" };
  function nav(sec, sel) {
    var h = "#" + sec; if (location.hash === h) E.render(); else location.hash = h;
    if (sel) setTimeout(function () { var el = document.querySelector(sel); if (el) el.scrollIntoView({ block: "center" }); }, 80);
  }
  function lastOf(a, y0) { for (var i = a.length - 1; i >= 0; i--) if (a[i] != null) return { v: a[i], y: y0 + i }; return null; }
  function money(p, lab) { return p ? function () { return E.bn(p.v) + (lab ? " " + t(lab) : "") + " · " + p.y; } : null; }
  function loadJSON(mod, id) { // the section's own loader when exposed, else the data block
    try { if (mod && mod.load) mod.load(); } catch (e) {} if (mod && mod.data) return mod.data;
    try { return JSON.parse(document.getElementById(id).textContent); } catch (e) { return null; }
  }
  function build() {
    if (IDX) return IDX; IDX = [];
    var add = function (ty, en, codes, val, go, ar) {
      ar = ar || E.arName(en); codes = codes.filter(Boolean).map(String);
      IDX.push({ ty: ty, en: en, ar: ar, fe: fold(en), fa: fold(ar), fx: fold(ALIAS[en] || ""), codes: codes, cf: codes.map(function (c) { return c.toUpperCase(); }), val: val, go: go });
    };
    var dict = function (k) { return [L.DICT.en[k], L.DICT.ar[k]]; };
    ["overview", "consumption", "industries", "states", "trade", "dollar", "connections", "income", "history", "methodology"].forEach(function (s) {
      var n = dict("nav." + s); add("sec", n[0], [], null, function () { nav(s); }, n[1]);
    });
    ["sources", "rules", "model", "validation", "checks", "limits", "glossary"].forEach(function (s) {
      var n = dict("meth.nav." + s); if (n[0]) add("sec", n[0], [], null, function () { nav("methodology", '[id*="' + s + '"]'); }, n[1]);
    });
    var SD = loadJSON(E.ST, "states-data"), TD = loadJSON(E.TR, "trade-data"), naics = {};
    if (SD && SD.lines) SD.lines.forEach(function (l) { var c = String(l.naics || "").split(/[^0-9A-Za-z]+/).filter(function (x) { return /\d/.test(x); }); if (c.length) naics[l.name] = c; });
    function tree(T, ty, key, setSel, lab) {
      var kids = {}; T.nodes.forEach(function (n) { if (n.parent) kids[n.parent] = 1; });
      T.nodes.forEach(function (n) { if (!n.crossListed) add(ty, n.name, [n.id, n.realCode].concat(naics[n.name] || []), money(n[key] && lastOf(n[key], T.years[0]), lab), function () { setSel(n, kids[n.id]); }); });
    }
    tree(D.gdpTree, "gdp", "v", function (n) { S.node = n.id; nav("overview"); });
    tree(D.pceTree, "pce", "v", function (n, k) { S.pce = k ? n.id : n.parent || n.id; S.pceSel = n.id; nav("consumption"); });
    tree(D.gdiTree, "inc", "v", function (n, k) { S.incView = k ? n.id : n.parent || n.id; S.incSel = n.id; nav("income"); });
    tree(D.industryTree, "ind", "va", function (n, k) { S.indView = k ? n.id : n.parent || n.id; S.indSel = n.id; nav("industries"); }, "srch.v.va");
    var ioInd = {};
    E.IO.industries.forEach(function (i) {
      ioInd[i.code] = 1; add("io", i.name, [i.code], money({ v: i.output / 1000, y: E.IO.year }, "srch.v.output"), function () { S.ioCode = i.code; nav("connections"); });
    });
    E.IO.commodities.forEach(function (c) {
      var it = E.ITEMS.filter(function (i) { return i.kind === "commodity" && (i.name === c.name || i.id.slice(-c.code.length - 1) === "_" + c.code); })[0];
      add("com", c.name, [c.code], money({ v: c.output / 1000, y: E.IO.year }, "srch.v.output"), function () {
        if (ioInd[c.code] || !it) { S.ioCode = ioInd[c.code] ? c.code : S.ioCode; nav("connections"); } else { S.item = it.id; S.filter = ""; nav("dollar"); }
      });
    });
    E.ITEMS.forEach(function (i) {
      add("item", i.name, [i.id], i.purchasers2023 ? money({ v: i.purchasers2023 / 1000, y: 2023 }, "srch.v.spent") : null, function () { S.item = i.id; S.filter = ""; S.back = null; nav("dollar"); }); });
    if (SD && SD.states) Object.keys(SD.states).forEach(function (k) {
      var s = SD.states[k], y0 = (SD.meta && SD.meta.years || [1997])[0];
      add("st", s.name, [s.abbr || k, k, s.fips], money(s.gdp && lastOf(s.gdp, y0), "srch.v.gdp"), function () { S.stSel = k; S.stDrill = null; nav("states"); });
    });
    if (TD) {
      var tot = function (o, y0) { var n = Math.min(o.x.length, o.m.length) - 1; return n < 0 ? null : { v: (o.x[n] || 0) + (o.m[n] || 0), y: y0 + n }; };
      Object.keys(TD.partners || {}).forEach(function (k) {
        var p = TD.partners[k]; add("ptr", p.name, [p.iso3, k], money(tot(p, TD.years[0]), "srch.v.trade"), function () { S.trList = "c"; S.trSel = k; nav("trade"); }); });
      Object.keys(TD.groups || {}).forEach(function (k) {
        var g = TD.groups[k]; add("reg", g.name, [k], money(tot(g, TD.years[0]), "srch.v.trade"), function () { S.trList = "r"; S.trSel = k; nav("trade"); }); });
      Object.keys(TD.hs2 || {}).forEach(function (k) {
        var h = TD.hs2[k]; add("hs", h.name, [k, "HS" + k], money(tot(h, TD.hsYears[0]), "srch.v.trade"), function () { S.hsChapter = k; nav("trade", '[data-ch="' + k + '"]'); }); });
    }
    D.headlines.forEach(function (h) {
      var k = "headline." + h.key + ".", fig = function () { return typeof h.value === "number" ? E.num(h.value, Math.abs(h.value) < 100 ? 1 : 0) : h.value; };
      add("head", L.DICT.en[k + "label"] || h.label, [h.series], function () { return fig() + " " + t(k + "unit", null, h.unit) + " · " + t(k + "period", null, h.period); }, function () { nav("overview", ".cards"); }, L.DICT.ar[k + "label"]);
    });
    var TE = L.TERMS, pairT = { realNominal: ["realGdp", "nominalGdp"], importsExports: ["exports", "imports"] };
    Object.keys(L.DICT.en).forEach(function (key) {
      var g = key.slice(7); if (key.indexOf("meth.g.") || /^(title|pair|or)$/.test(g)) return;
      var ks = (pairT[g] || [g]).filter(function (x) { return TE[x]; }); if (!ks.length) return;
      var nm = function (i) { return ks.map(function (x) { return TE[x][i]; }).join(" / "); };
      add("gloss", nm(2), [], null, function () { nav("methodology", '[id*="glossary"]'); }, nm(1));
    });
    return IDX;
  }

  /* ---------- matching: both languages, codes first ---------- */
  function wordAt(f, q) { // index of q at a word start (Arabic: also after the article ال), or -1
    for (var i = f.indexOf(q); i >= 0; i = f.indexOf(q, i + 1)) {
      if (!i || /[\s\-(,/&;:]/.test(f[i - 1]) || (f.substr(i - 2, 2) === "ال" && (i === 2 || /\s/.test(f[i - 3])))) return i;
    } return -1;
  }
  function score(e, q, qc, toks) { // exact code 1000, code prefix 800, name prefix 600, word prefix 400, all words / alias 300, substring 200
    var s = qc.length > 1 && e.cf.indexOf(qc) >= 0 ? 1000 : /\d/.test(qc) && qc.length > 1 && e.cf.some(function (c) { return c.indexOf(qc) === 0; }) ? 800 : 0;
    [e.fe, e.fa].forEach(function (f) {
      s = Math.max(s, !f ? 0 : f.indexOf(q) === 0 ? 600 : wordAt(f, q) >= 0 ? 400 : toks.length > 1 && toks.every(function (w) { return wordAt(f, w) >= 0; }) ? 300 : q.length > 2 && f.indexOf(q) >= 0 ? 200 : 0);
    });
    return Math.max(s, e.fx && q.length > 2 && wordAt(e.fx, q) >= 0 ? 300 : 0);
  }
  function query(raw) {
    var q = fold(String(raw).trim()).replace(/\s+/g, " "), qc = String(raw).trim().toUpperCase().replace(/^HS\s*/, "").replace(/\s+/g, ""), toks = q.split(" "), hits = [], groups = {}, out = [], n = 0;
    if (!q) return [];
    build().forEach(function (e) { var s = score(e, q, qc, toks); if (s) hits.push([s, e]); });
    hits.sort(function (a, b) { return b[0] - a[0] || a[1].en.length - b[1].en.length; });
    hits.forEach(function (h) {
      var ty = h[1].ty, g = groups[ty] || (groups[ty] = out[out.push({ ty: ty, items: [], total: 0 }) - 1]);
      g.total++; if (g.items.length < 6 && n < 30) { g.items.push(h[1]); n++; }
    });
    return out.filter(function (g) { return g.items.length; });
  }
  E.SRCH = { build: build, query: query };

  /* ---------- UI: header combobox and results overlay ---------- */
  var head = document.querySelector(".x-head"); if (!head) return;
  var wrap = document.createElement("div"); wrap.className = "x-gs";
  wrap.innerHTML = '<input class="x-field x-gs__in" id="x-gs-in" type="search" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="x-gs-list" autocomplete="off" spellcheck="false" />' +
    '<kbd class="x-gs__kbd" aria-hidden="true">/</kbd><button class="x-gs__close" type="button"></button>' +
    '<div class="x-gs__pop" hidden><p class="x-gs__status" role="status" aria-live="polite"></p><div class="x-gs__list" id="x-gs-list" role="listbox"></div></div>';
  head.insertBefore(wrap, head.querySelector(".x-tools"));
  var inp = wrap.querySelector("input"), pop = wrap.querySelector(".x-gs__pop"), list = wrap.querySelector(".x-gs__list"), status = wrap.querySelector(".x-gs__status");
  var opts = [], cur = -1;
  function texts() { inp.placeholder = t("srch.placeholder"); inp.setAttribute("aria-label", t("srch.label")); inp.title = t("srch.shortcut"); list.setAttribute("aria-label", t("srch.label")); wrap.querySelector(".x-gs__close").textContent = t("srch.close"); }
  function hl(s, q, toks) {
    var f = "", map = [];
    for (var i = 0; i < s.length; i++) { var c = fold(s[i]); for (var k = 0; k < c.length; k++) { f += c[k]; map.push(i); } }
    var w = q, j = wordAt(f, w); if (j < 0) j = f.indexOf(w); if (j < 0 && toks.length > 1) { w = toks[0]; j = wordAt(f, w); }
    if (j < 0 || !w) return esc(s); var a = map[j], b = map[j + w.length - 1] + 1;
    return esc(s.slice(0, a)) + "<mark>" + esc(s.slice(a, b)) + "</mark>" + esc(s.slice(b));
  }
  function group(id, title, rows) { return '<div role="group" aria-labelledby="' + id + '"><p class="x-gs__h" id="' + id + '" role="presentation">' + title + "</p>" + rows + "</div>"; }
  function render() {
    var raw = inp.value, q = fold(raw.trim()).replace(/\s+/g, " "), toks = q.split(" "), ar = L.lang === "ar", html = "", i = 0;
    opts = []; cur = -1; inp.removeAttribute("aria-activedescendant");
    var opt = function (inner, data) { opts.push(data); return '<div class="x-gs__opt" role="option" id="x-gs-o' + i + '" data-i="' + i++ + '" aria-selected="false">' + inner + "</div>"; };
    if (!q) {
      var chips = function (arr) { return arr.map(function (s) { var a = /[\u0600-\u06FF]/.test(s); return opt('<span class="x-gs__name" lang="' + (a ? "ar" : "en") + '" dir="' + (a ? "rtl" : "ltr") + '">' + esc(s) + "</span>", { q: s }); }).join(""); };
      if (RECENT.length) html += group("x-gs-gr", esc(t("srch.recent")), chips(RECENT));
      html += group("x-gs-gs", esc(t("srch.suggested")), chips(SUGGEST));
      status.textContent = "";
    } else {
      var gs = query(raw), total = 0;
      gs.forEach(function (g, gi) {
        total += g.total; html += group("x-gs-g" + gi, esc(t("srch.t." + g.ty)) + " <span>· " + E.num(g.total) + "</span>", g.items.map(function (e) {
          var main = ar && e.ar ? e.ar : e.en, other = ar ? (e.ar ? e.en : "") : e.ar, ol = ar ? "en" : "ar", v = e.val ? e.val() : "";
          return opt('<span class="x-gs__name"><span lang="' + (ar && e.ar ? "ar" : "en") + '" dir="auto">' + hl(main, q, toks) + "</span>" +
            (other ? '<small lang="' + ol + '" dir="' + (ol === "ar" ? "rtl" : "ltr") + '">' + hl(other, q, toks) + "</small>" : "") + "</span>" +
            '<span class="x-gs__meta"><span class="pill">' + esc(t("srch.c." + e.ty)) + "</span>" + (e.codes[0] ? E.bdi(esc(e.codes[0])) : "") + (v ? "<span>" + esc(v) + "</span>" : "") + "</span>", { e: e });
        }).join(""));
      });
      if (!gs.length) html = '<div class="x-gs__empty"><b>' + esc(t("srch.none", { q: raw.trim() })) + "</b>" + esc(t("srch.noneHint")) + "</div>";
      status.textContent = gs.length ? t("srch.count", { n: E.num(total) }) : t("srch.none", { q: raw.trim() });
    }
    list.innerHTML = html;
  }
  function open() { if (!wrap.classList.contains("is-open")) { texts(); build(); wrap.classList.add("is-open"); pop.hidden = false; inp.setAttribute("aria-expanded", "true"); render(); } }
  function close() { wrap.classList.remove("is-open"); pop.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); cur = -1; }
  function move(d) {
    var els = list.querySelectorAll("[role=option]"); if (!els.length) return;
    if (cur >= 0) els[cur].setAttribute("aria-selected", "false");
    cur = (cur + d + els.length) % els.length; els[cur].setAttribute("aria-selected", "true"); inp.setAttribute("aria-activedescendant", els[cur].id); els[cur].scrollIntoView({ block: "nearest" });
  }
  function choose(k) {
    var o = opts[k]; if (!o) return; if (o.q) { inp.value = o.q; render(); inp.focus(); return; }
    var q = inp.value.trim(); RECENT = [q].concat(RECENT.filter(function (r) { return r !== q; })).slice(0, 5); inp.value = ""; close(); inp.blur(); o.e.go();
  }
  inp.addEventListener("focus", open); inp.addEventListener("click", open); inp.addEventListener("input", function () { open(); render(); });
  inp.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(); move(e.key === "ArrowDown" ? 1 : -1); }
    else if (e.key === "Enter") { e.preventDefault(); choose(cur >= 0 ? cur : opts[0] && opts[0].e ? 0 : -1); }
    else if (e.key === "Escape") { e.preventDefault(); if (wrap.classList.contains("is-open")) close(); else inp.value = ""; }
  });
  list.addEventListener("mousedown", function (e) { e.preventDefault(); });
  list.addEventListener("click", function (e) { var o = e.target.closest("[role=option]"); if (o) choose(+o.dataset.i); });
  wrap.querySelector(".x-gs__close").addEventListener("click", function () { close(); inp.blur(); });
  document.addEventListener("mousedown", function (e) { if (!wrap.contains(e.target)) close(); });
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase(), el = e.target, typing = el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    if ((k === "k" && (e.ctrlKey || e.metaKey)) || (k === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); inp.focus(); inp.select(); }
  });
  var r0 = E.render; E.render = function () { var x = r0.apply(this, arguments); texts(); if (wrap.classList.contains("is-open")) render(); return x; };
  texts();
})();
