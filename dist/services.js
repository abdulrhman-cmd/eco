/* Services trade, part 1: hero, goods vs services (BOP basis), service categories butterfly and panel (BEA ITA / ISA Table 2.1). Data is parsed on first visit.
   Exposes E.SV = {data, helpers, yearIdx(y), load, setYear}; parts 2–3 add E.SV.renderPartners(el) and E.SV.renderDigital(el). Year changes fire "sv:year" on document. */
(function () {
  "use strict";
  var E = window.EconApp; if (!E) return;
  var $ = E.$, esc = E.esc, t = E.t, term = E.term, nm = E.name, nameBi = E.nameBi, bdi = E.bdi, L = E.I18N, state = E.state, bn = E.bn, pct = E.pct;
  [
    ["sv.eyebrow", "Services trade · {year}", "تجارة الخدمات · {year}"], ["sv.title", "The United States sells more services to the world than it buys.", "تبيع الولايات المتحدة للعالم من الخدمات أكثر مما تشتري منه."],
    ["sv.explain", "Services cross borders without containers: a consulting report emailed, a software license, a tourist's hotel bill.", "تعبر الخدمات الحدود دون حاويات: تقرير استشاري يُرسَل بالبريد الإلكتروني، أو ترخيص برمجيات، أو فاتورة فندق يدفعها سائح."],
    ["sv.badge", "{cb} only — affiliate sales are a separate measure (not included)", "{cb} فقط — مبيعات الشركات التابعة مقياس منفصل (غير مشمولة)"],
    ["sv.x", "Services exports", "صادرات الخدمات"], ["sv.m", "Services imports", "واردات الخدمات"], ["sv.sur", "Services surplus", "فائض الخدمات"], ["sv.def", "Services deficit", "عجز الخدمات"],
    ["sv.vs", "vs {prev}", "مقارنةً بعام {prev}"], ["sv.year", "Year", "السنة"], ["sv.play", "Play", "تشغيل"], ["sv.pause", "Pause", "إيقاف مؤقت"],
    ["sv.gs.title", "Goods run a deficit; services run a surplus.", "تسجّل السلع عجزًا، وتسجّل الخدمات فائضًا."],
    ["sv.gs.sub", "{bop} basis, $bn. Goods balance below zero, services above; the line is the combined goods-and-services balance.", "على أساس {bop}، بمليارات الدولارات. ميزان السلع تحت الصفر والخدمات فوقه؛ ويمثّل الخط الميزان المجمّع للسلع والخدمات."],
    ["sv.gs.subD", "{bop} basis, $bn. Exports above zero, imports below, each split into goods and services.", "على أساس {bop}، بمليارات الدولارات. الصادرات فوق الصفر والواردات تحته، وكلٌّ منهما مقسّم إلى سلع وخدمات."],
    ["sv.gs.note", "Goods here are on a balance of payments basis and differ slightly from the Census figures in the Trade section.", "السلع هنا على أساس ميزان المدفوعات، وتختلف قليلًا عن أرقام مكتب الإحصاء الواردة في قسم التجارة."],
    ["sv.v.bal", "Balances", "الموازين"], ["sv.v.dec", "Decompose", "التفكيك"], ["sv.area", "Partner", "الشريك"], ["sv.world", "All countries, 1960–2025", "جميع الدول، 1960–2025"],
    ["sv.goods", "Goods", "السلع"], ["sv.serv", "Services", "الخدمات"], ["sv.comb", "Goods and services", "السلع والخدمات"],
    ["sv.gx", "Goods exports", "صادرات السلع"], ["sv.sx", "Services exports", "صادرات الخدمات"], ["sv.gm", "Goods imports", "واردات السلع"], ["sv.sm", "Services imports", "واردات الخدمات"],
    ["sv.deficit", "deficit", "عجز"], ["sv.surplus", "surplus", "فائض"], ["sv.np", "not published", "غير منشور"],
    ["sv.gsAria", "Goods and services trade for {area}, {a}–{b}, $bn", "تجارة السلع والخدمات مع {area}، {a}–{b}، بمليارات الدولارات"],
    ["sv.gsSrc", "Source: BEA International Transactions, balance of payments basis, $bn", "المصدر: مكتب التحليل الاقتصادي الأمريكي (BEA)، المعاملات الدولية، على أساس ميزان المدفوعات، بمليارات الدولارات"],
    ["sv.cat.title", "Which services the United States sells and buys, {year}.", "الخدمات التي تبيعها الولايات المتحدة وتشتريها، {year}."],
    ["sv.cat.sub", "Exports extend to one side, imports to the other; the dark tick marks the net balance. Select a row to see its parts.", "تمتد الصادرات إلى جهة والواردات إلى الجهة الأخرى، وتشير العلامة الداكنة إلى الرصيد الصافي. اختر صفًّا لعرض بنوده الفرعية."],
    ["sv.all", "All categories", "جميع الفئات"], ["sv.allServ", "All services", "جميع الخدمات"], ["sv.net", "Net", "الصافي"], ["sv.parts", "{n} parts", "{n} بنود فرعية"],
    ["sv.npNote", "Not published: withheld by BEA to avoid disclosing individual companies (D), or not available.", "غير منشور: حجبه مكتب التحليل الاقتصادي لتجنّب الكشف عن بيانات شركات بعينها (D)، أو غير متاح."],
    ["sv.c.S30", "Financial services", "الخدمات المالية"], ["sv.c.S55", "Software & cloud computing", "البرمجيات والحوسبة السحابية"], ["sv.c.S54", "Telecommunications", "الاتصالات"],
    ["sv.c.S39", "Intellectual property", "الملكية الفكرية"], ["sv.c.S68", "Consulting", "الاستشارات"], ["sv.c.S26", "Insurance", "التأمين"], ["sv.c.S15", "Travel", "السفر"],
    ["sv.c.S4", "Transportation", "النقل"], ["sv.c.S62", "Other business services", "خدمات الأعمال الأخرى"],
    ["sv.ex.S30", "Fees and commissions on banking, asset management and securities trading, plus FISIM (financial intermediation services indirectly measured): the margin banks earn between lending and deposit rates.", "الرسوم والعمولات على الخدمات المصرفية وإدارة الأصول وتداول الأوراق المالية، إضافةً إلى خدمات الوساطة المالية المقيسة بصورة غير مباشرة (FISIM)، وهي الهامش الذي تحققه المصارف بين أسعار الإقراض وأسعار الودائع."],
    ["sv.ex.S55", "Software sold or licensed for use, including end-user licenses and customization; cloud computing services, renting computing power, storage and applications over the internet; and IT consulting and support.", "البرمجيات المبيعة أو المرخّصة للاستخدام، بما فيها تراخيص المستخدم النهائي والتخصيص؛ وخدمات الحوسبة السحابية، أي استئجار القدرة الحاسوبية والتخزين والتطبيقات عبر الإنترنت؛ وخدمات استشارات تقنية المعلومات والدعم الفني."],
    ["sv.ex.S54", "Carrying voice, data and video across borders: calls, mobile roaming, and satellite and internet transmission.", "نقل الصوت والبيانات والفيديو عبر الحدود: المكالمات، والتجوال، والإرسال عبر الأقمار الصناعية والإنترنت."],
    ["sv.ex.S39", "Charges for the right to use patents, trademarks, franchises, industrial processes and copyrighted works such as software, films and music: royalties and license fees, not the purchase of the rights themselves.", "رسوم حق استخدام براءات الاختراع والعلامات التجارية والامتيازات والعمليات الصناعية والأعمال المحمية بحقوق المؤلف كالبرمجيات والأفلام والموسيقى: إتاوات ورسوم ترخيص، لا شراء الحقوق ذاتها."],
    ["sv.ex.S68", "Legal, accounting, management consulting, public relations and advertising work done for clients abroad.", "الخدمات القانونية والمحاسبية والاستشارات الإدارية والعلاقات العامة والإعلان المقدَّمة لعملاء في الخارج."],
    ["sv.ex.S26", "Premiums less normal claims on direct insurance, plus reinsurance (insurers buying cover from other insurers to spread large risks) and auxiliary services such as brokerage.", "الأقساط بعد خصم المطالبات الاعتيادية في التأمين المباشر، إضافةً إلى إعادة التأمين (شراء شركات التأمين تغطيةً من شركات أخرى لتوزيع المخاطر الكبيرة) والخدمات المساندة كالوساطة."],
    ["sv.ex.S15", "What visitors spend in the country they visit: hotels, meals, local transport, and the tuition and living costs of foreign students and medical patients.", "ما ينفقه الزائرون في البلد الذي يزورونه: الفنادق والوجبات والنقل المحلي، ورسوم الدراسة وتكاليف المعيشة للطلاب والمرضى الأجانب."],
    ["sv.ex.S4", "Moving people and freight by sea, air and other modes, plus port services; includes fares paid to carriers based in another country.", "نقل الركاب والبضائع بحرًا وجوًّا وبوسائل أخرى، إضافةً إلى خدمات الموانئ؛ ويشمل الأجور المدفوعة لناقلين مقيمين في بلد آخر."],
    ["sv.ex.S62", "Research and development, professional and management consulting, and technical and trade-related services such as engineering, architecture and waste treatment.", "البحث والتطوير، والاستشارات المهنية والإدارية، والخدمات الفنية والمرتبطة بالتجارة كالهندسة والعمارة ومعالجة النفايات."],
    ["sv.p.x", "Exports", "الصادرات"], ["sv.p.m", "Imports", "الواردات"], ["sv.p.bal", "Balance", "الرصيد"], ["sv.p.share", "Share of US services exports", "الحصة من صادرات الخدمات الأمريكية"],
    ["sv.p.cagr", "Average annual growth", "متوسط النمو السنوي"], ["sv.p.cagrV", "{v} since {y}", "{v} منذ {y}"], ["sv.spark", "Exports and imports, {a}–{b}, $bn", "الصادرات والواردات، {a}–{b}، بمليارات الدولارات"],
    ["sv.src", "Source: BEA International Services Table 2.1, line {n}, $bn", "المصدر: مكتب التحليل الاقتصادي الأمريكي (BEA)، جدول الخدمات الدولية 2.1، السطر {n}، بمليارات الدولارات"]
  ].forEach(function (r) { L.DICT.en[r[0]] = r[1]; L.DICT.ar[r[0]] = r[2]; });
  [["bop", "Balance of payments", "ميزان المدفوعات"], ["crossBorder", "Cross-border trade", "التجارة عبر الحدود"], ["ddServ", "Digitally deliverable services", "الخدمات القابلة للتقديم رقميًا"],
    ["ict", "ICT services", "خدمات تقنية المعلومات والاتصالات"], ["affiliated", "Affiliated", "بين الشركات المرتبطة"], ["unaffiliated", "Unaffiliated", "بين الشركات غير المرتبطة"]
  ].forEach(function (r) { L.TERMS[r[0]] = [r[1], r[2], r[1]]; });

  var SV = E.SV = E.SV || {}, D = null, Y0 = 1999, Y1 = 2025, byId = {}, chart = null, gsS = null, timer = null;
  var CH = ["S30", "S55", "S54", "S39", "S68", "S26", "S15", "S4", "S62"], ROOT = "S1";
  function load() {
    if (D) return D;
    D = SV.data = JSON.parse($("services-data").textContent);
    Y0 = D.meta.years[0]; Y1 = D.meta.years[1];
    D.types.forEach(function (n) { byId[n.id] = n; });
    return D;
  }
  function yi(y) { return y - Y0; }
  function at(a, i) { return a && i >= 0 && i < a.length ? a[i] : null; }
  function any(a) { return !!a && a.some(function (v) { return v != null; }); }
  function bnp(v) { return v == null ? t("sv.np") : bn(v); } function bn1(v) { return (L.isRTL() ? "" : "$") + L.fmtNum(v, 1) + " " + t("unit.bn"); }
  function sgn(v) { return v == null ? t("sv.np") : v > 0 ? bn(-v).replace("−", "+") : bn(v); }
  function word(v) { return v == null ? "" : " " + t(v < 0 ? "sv.deficit" : "sv.surplus"); }
  function kids(p) { return D.types.filter(function (n) { return n.parent === p && (any(n.x) || any(n.m)); }); }
  function line(id) { return id.replace(/^[SM]/, ""); }
  function cagr(a, i) { var f = -1; for (var k = 0; k <= i; k++) if (a && a[k] > 0) { f = k; break; } return f < 0 || f >= i || !(a[i] > 0) ? null : { v: Math.pow(a[i] / a[f], 1 / (i - f)) - 1, y: Y0 + f }; }
  function node(id) { return id && byId[id] ? byId[id] : { id: ROOT, name: null, x: D.total.x, m: D.total.m }; }
  SV.load = load; SV.yearIdx = yi;
  SV.helpers = { bnp: bnp, sgn: sgn, word: word, kids: kids, byId: byId, cagr: cagr, any: any, at: at, rtl: function () { return L.isRTL(); }, years: function () { return [Y0, Y1]; } };

  /* ---------- goods vs services (gs / gsByArea) ---------- */
  function gsSer() {
    var a = state.svArea, o = a ? D.gsByArea[a] : D.gs, f = a ? ["gx", "sx", "gm", "sm"] : ["goodsX", "servX", "goodsM", "servM"], n = o.years[1] - o.years[0] + 1, S = { y0: o.years[0], lab: [] };
    ["gx", "sx", "gm", "sm"].forEach(function (k, j) { S[k] = o[f[j]] || new Array(n).fill(null); });
    for (var y = o.years[0]; y <= o.years[1]; y++) S.lab.push(String(y));
    var d = function (p, q, s) { return p.map(function (v, i) { return v == null || q[i] == null ? null : +(v + s * q[i]).toFixed(3); }); };
    S.gb = d(S.gx, S.gm, -1); S.sb = d(S.sx, S.sm, -1); S.cb = d(S.gb, S.sb, 1);
    return S;
  }
  function gsChart() {
    var S = gsS = gsSer(), dec = state.svMode === "dec", rt = L.isRTL(), cv = $("x-sv-gs"), neg = function (a) { return a.map(function (v) { return v == null ? null : -v; }); };
    if (chart) chart.destroy();
    cv.setAttribute("aria-label", t("sv.gsAria", { area: state.svArea ? nm(state.svArea) : t("sv.world"), a: S.lab[0], b: S.lab[S.lab.length - 1] }));
    var ds = dec ? [["sv.gx", S.gx, 1, "x", "origin"], ["sv.sx", S.sx, 2, "x", "-1"], ["sv.gm", neg(S.gm), 1, "m", "origin"], ["sv.sm", neg(S.sm), 2, "m", "-1"]].map(function (r) {
      return { type: "line", label: t(r[0]), data: r[1], stack: r[3], fill: r[4], borderColor: "var(--chart-" + r[2] + ")", backgroundColor: "var(--chart-" + r[2] + ")", borderWidth: 1, pointRadius: 0 };
    }) : [{ type: "bar", label: t("sv.goods"), data: S.gb, backgroundColor: "var(--chart-1)", stack: "b", order: 2 }, { type: "bar", label: t("sv.serv"), data: S.sb, backgroundColor: "var(--chart-2)", stack: "b", order: 2 },
      { type: "line", label: t("sv.comb"), data: S.cb, borderColor: "var(--chart-ink)", backgroundColor: "var(--chart-ink)", stack: "c", order: 1, fill: false, pointRadius: 0 }];
    chart = new Chart(cv, { data: { labels: S.lab, datasets: ds }, options: {
      interaction: { mode: "index", intersect: false },
      scales: { x: { stacked: true, reverse: rt }, y: { stacked: true, position: rt ? "right" : "left", ticks: { callback: function (v) { return L.fmtNum(v); } } } },
      plugins: { tooltip: { callbacks: { label: function (c) { var v = c.raw; return c.dataset.label + ": " + (v == null ? t("sv.np") : dec ? bn(Math.abs(v)) : sgn(v) + word(v)); } } } },
      onClick: function (e, els) { if (els.length) { var y = S.y0 + els[0].index; if (y >= Y0 && y <= Y1) setYear(y); } }
    } });
    gsMark();
  }
  function gsMark() {
    if (!chart || !gsS) return;
    var S = gsS, i = state.svYear - S.y0, dec = state.svMode === "dec", r = S.lab.map(function (l, k) { return k === i ? 4 : 0; });
    chart.data.datasets.forEach(function (d) { if (d.type === "line") d.pointRadius = r; });
    chart.update("none");
    var w = function (k, v) { return "<span>" + esc(t(k)) + " <b>" + esc(dec ? bnp(v) : sgn(v)) + "</b>" + esc(dec ? "" : word(v)) + "</span>"; };
    $("x-sv-read").innerHTML = bdi(state.svYear) + " · " + (dec ? [w("sv.gx", S.gx[i]), w("sv.sx", S.sx[i]), w("sv.gm", S.gm[i]), w("sv.sm", S.sm[i])] : [w("sv.goods", S.gb[i]), w("sv.serv", S.sb[i]), w("sv.comb", S.cb[i])]).join(" · ");
  }

  /* ---------- categories: butterfly, crumbs, chips, panel ---------- */
  function bfBuild() {
    var cat = state.svCat || null, rows = kids(cat), chain = [], c = cat;
    while (c) { chain.unshift(byId[c]); c = byId[c].parent; }
    $("x-sv-crumbs").innerHTML = '<button type="button" data-cat=""' + (cat ? "" : ' aria-current="true"') + ">" + esc(t("sv.all")) + "</button>" +
      chain.map(function (n, k) { return '<span aria-hidden="true">›</span><button type="button" data-cat="' + n.id + '"' + (k === chain.length - 1 ? ' aria-current="true"' : "") + ">" + esc(nm(n.name)) + "</button>"; }).join("");
    $("x-sv-chips").innerHTML = ['<button type="button" data-chip="" aria-pressed="' + !state.svSel + '">' + esc(t("sv.all")) + "</button>"].concat(CH.map(function (id) {
      return '<button type="button" data-chip="' + id + '" aria-pressed="' + (state.svSel === id) + '">' + esc(t("sv.c." + id)) + "</button>"; })).join("");
    var mx = 0; rows.forEach(function (n) { [n.x, n.m].forEach(function (a) { (a || []).forEach(function (v) { if (v > mx) mx = v; }); }); });
    SV._mx = mx || 1;
    $("x-sv-bf").innerHTML = rows.map(function (n) {
      var k = kids(n.id).length;
      return '<button type="button" class="x-sv-row" data-id="' + n.id + '" aria-pressed="' + (state.svSel === n.id) + '"><span class="x-sv-nm"><span>' + esc(nm(n.name)) + (k ? ' <small>' + esc(t("sv.parts", { n: k })) + "</small>" : "") +
        '</span><small class="x-sv-net"></small></span><span class="x-sv-tr" aria-hidden="true"><i class="x-sv-bx"></i><i class="x-sv-bm"></i><b class="x-sv-mk"></b></span><span class="x-sv-vs"><em class="x-sv-vx"></em><em class="x-sv-vm"></em></span></button>';
    }).join("");
    bfDraw();
  }
  function bfDraw() {
    var i = yi(state.svYear), mx = SV._mx, w = function (v) { return (v == null ? 0 : Math.max(0, v) / mx * 50).toFixed(2) + "%"; };
    $("x-sv-ct").textContent = t("sv.cat.title", { year: state.svYear });
    $("x-sv-bf").querySelectorAll("[data-id]").forEach(function (r) {
      var n = byId[r.dataset.id], x = at(n.x, i), m = at(n.m, i), net = x != null && m != null ? x - m : null, mk = r.querySelector(".x-sv-mk");
      r.querySelector(".x-sv-bx").style.width = w(x); r.querySelector(".x-sv-bm").style.width = w(m);
      mk.style.insetInlineStart = (50 - (net || 0) / mx * 50).toFixed(2) + "%"; mk.style.opacity = net == null ? 0 : 1;
      r.querySelector(".x-sv-vx").textContent = t("sv.p.x") + " " + bnp(x); r.querySelector(".x-sv-vm").textContent = t("sv.p.m") + " " + bnp(m);
      r.querySelector(".x-sv-net").textContent = net == null ? "" : t("sv.net") + " " + sgn(net);
      r.setAttribute("aria-label", nm(n.name) + ": " + t("sv.p.x") + " " + bnp(x) + ", " + t("sv.p.m") + " " + bnp(m) + (net == null ? "" : ", " + t("sv.net") + " " + sgn(net) + word(net)));
    });
  }
  function spark(n, i) {
    var rt = L.isRTL(), hi = 1, span = Y1 - Y0, fx = function (k) { var f = k / span * 200; return (rt ? 200 - f : f).toFixed(1); };
    [n.x, n.m].forEach(function (a) { (a || []).forEach(function (v) { if (v > hi) hi = v; }); });
    var path = function (a) { var d = "", pen = false; (a || []).forEach(function (v, k) { if (v == null) { pen = false; return; } d += (pen ? "L" : "M") + fx(k) + "," + (46 - v / hi * 42).toFixed(1); pen = true; }); return d; };
    return '<svg viewBox="0 0 200 48" preserveAspectRatio="none" role="img" aria-label="' + esc(t("sv.spark", { a: Y0, b: Y1 })) + '"><line x1="' + fx(i) + '" x2="' + fx(i) + '" y1="0" y2="48" style="stroke:var(--stroke-primary)" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + path(n.x) + '" style="fill:none;stroke:var(--chart-1);stroke-width:1.5" vector-effect="non-scaling-stroke"/><path d="' + path(n.m) + '" style="fill:none;stroke:var(--chart-2);stroke-width:1.5" vector-effect="non-scaling-stroke"/></svg>';
  }
  function panel() {
    var n = node(state.svSel), i = yi(state.svYear), x = at(n.x, i), m = at(n.m, i), net = x != null && m != null ? x - m : null, tx = at(D.total.x, i), cx = cagr(n.x, i), cm = cagr(n.m, i);
    var row = function (k, v) { return '<div class="x-row"><span>' + esc(t(k)) + "</span><b>" + v + "</b></div>"; }, cg = function (c) { return c ? esc(t("sv.p.cagrV", { v: pct(c.v), y: c.y })) : esc(t("sv.np")); };
    $("x-panel").innerHTML = '<p class="x-sub">' + esc(t("sv.eyebrow", { year: state.svYear })) + "</p><h3>" + (n.name ? nameBi(n.name) : esc(t("sv.allServ"))) + "</h3>" +
      '<div class="x-rows">' + row("sv.p.x", esc(bnp(x))) + row("sv.p.m", esc(bnp(m))) + row("sv.p.bal", esc(sgn(net) + word(net))) +
      row("sv.p.share", esc(x != null && tx ? pct(x / tx) : t("sv.np"))) + row("sv.p.cagr", esc(t("sv.p.x")) + " " + cg(cx) + "<br>" + esc(t("sv.p.m")) + " " + cg(cm)) +
      '<div class="x-row"><span class="x-sub">' + esc(t("sv.spark", { a: Y0, b: Y1 })) + ' <span class="x-sv-sw x-sv-sw--x"></span>' + esc(t("sv.p.x")) + ' <span class="x-sv-sw x-sv-sw--m"></span>' + esc(t("sv.p.m")) + "</span>" + spark(n, i) + "</div></div>" +
      (L.DICT.en["sv.ex." + n.id] ? "<p>" + esc(t("sv.ex." + n.id)) + "</p>" : "") + '<p class="fineprint">' + esc(t("sv.src", { n: line(n.id) })) + "</p>";
  }
  function pick(id) { state.svSel = id || null; state.svCat = id ? (kids(id).length ? id : byId[id].parent) : null; bfBuild(); panel(); }

  /* ---------- shared year ---------- */
  function setYear(y) {
    state.svYear = Math.max(Y0, Math.min(Y1, y));
    var s = $("x-sv-y"); if (!s) return stop();
    s.value = state.svYear; $("x-sv-yl").textContent = state.svYear;
    gsMark(); bfDraw(); panel();
    document.dispatchEvent(new CustomEvent("sv:year", { detail: { year: state.svYear } }));
  }
  function stop() { if (timer) clearInterval(timer); timer = null; var b = $("x-sv-play"); if (b) { b.textContent = t("sv.play"); b.setAttribute("aria-pressed", "false"); } }
  function play() {
    if (timer) return stop();
    if (state.svYear >= Y1) setYear(Y0);
    $("x-sv-play").textContent = t("sv.pause"); $("x-sv-play").setAttribute("aria-pressed", "true");
    timer = setInterval(function () { if (!$("x-sv-y") || state.svYear >= Y1) return stop(); setYear(state.svYear + 1); }, 700);
  } SV.setYear = setYear;

  function view(el) {
    load(); stop();
    if (state.svYear == null) state.svYear = Y1;
    if (!state.svMode) state.svMode = "bal";
    if (state.svArea == null) state.svArea = "";
    var N = yi(Y1), X = D.total.x, M = D.total.m, bal = X[N] - M[N], g = function (a) { return a[N - 1] ? a[N] / a[N - 1] - 1 : null; }, vs = esc(t("sv.vs", { prev: Y1 - 1 }));
    var stat = function (fig, lab, gr) { return '<div class="stat"><span class="stat__fig">' + esc(fig) + '</span><span class="stat__label">' + esc(lab) + (gr === undefined ? "" : " · " + E.growth(gr) + " " + vs) + "</span></div>"; };
    var areas = Object.keys(D.gsByArea).filter(function (k) { var o = D.gsByArea[k]; return k !== "All countries" && ["gx", "sx", "gm", "sm"].some(function (f) { return any(o[f]); }); });
    if (state.svArea && areas.indexOf(state.svArea) < 0) state.svArea = "";
    var mode = function (v, k) { return '<button type="button" data-mode="' + v + '" aria-pressed="' + (state.svMode === v) + '">' + esc(t(k)) + "</button>"; };
    el.innerHTML = '<section class="section"><div class="head"><p class="head__eyebrow">' + esc(t("sv.eyebrow", { year: Y1 })) + "</p><h2>" + esc(t("sv.title")) + '</h2><p class="head__sub">' + esc(t("sv.explain")) + "</p></div>" +
      '<p><span class="chip">' + esc(t("sv.badge", { cb: term("crossBorder") })) + '</span></p><section class="stats">' + stat(bn1(X[N]), t("sv.x") + " " + Y1, g(X)) + stat(bn1(M[N]), t("sv.m") + " " + Y1, g(M)) +
      stat(bn1(Math.abs(bal)), t(bal >= 0 ? "sv.sur" : "sv.def") + " " + Y1) + "</section></section>" +
      '<div class="x-st-ctl x-sv-bar"><label for="x-sv-y">' + esc(t("sv.year")) + '</label><input type="range" id="x-sv-y" min="' + Y0 + '" max="' + Y1 + '" value="' + state.svYear + '"><b id="x-sv-yl">' + state.svYear +
      '</b><button type="button" id="x-sv-play" aria-pressed="false">' + esc(t("sv.play")) + "</button></div>" +
      '<section class="section" id="x-sv-gsec"><div class="head"><h2>' + esc(t("sv.gs.title")) + '</h2><p class="head__sub">' + esc(t(state.svMode === "dec" ? "sv.gs.subD" : "sv.gs.sub", { bop: term("bop") })) + "</p></div>" +
      '<div class="x-st-ctl" role="group">' + mode("bal", "sv.v.bal") + mode("dec", "sv.v.dec") + '<label for="x-sv-area">' + esc(t("sv.area")) + '</label><select class="x-field" id="x-sv-area"><option value="">' + esc(t("sv.world")) + "</option>" +
      areas.map(function (k) { return '<option value="' + esc(k) + '"' + (k === state.svArea ? " selected" : "") + ">" + esc(nm(k)) + "</option>"; }).join("") + "</select></div>" +
      '<figure class="chart"><div class="chart__canvas chart__canvas--tall"><canvas id="x-sv-gs" role="img"></canvas></div></figure><p class="fineprint" id="x-sv-read" aria-live="polite"></p>' +
      '<p class="fineprint">' + esc(t("sv.gs.note")) + " " + esc(t("sv.gsSrc")) + "</p></section>" +
      '<section class="section"><div class="head"><h2 id="x-sv-ct"></h2><p class="head__sub">' + esc(t("sv.cat.sub")) + '</p></div><div class="x-st-ctl" role="group" id="x-sv-chips"></div><nav class="x-crumbs" id="x-sv-crumbs" aria-label="' + esc(t("sv.all")) + '"></nav>' +
      '<div class="x-sv-key" aria-hidden="true"><span class="x-sv-key--x">' + esc(t("sv.p.x")) + '</span><span class="x-sv-key--m">' + esc(t("sv.p.m")) + '</span></div><div class="x-sv-bf" id="x-sv-bf"></div>' +
      '<p class="fineprint">' + esc(t("sv.npNote")) + "</p></section>" + '<div id="x-sv-partners"></div><div id="x-sv-digital"></div>';
    $("x-sv-y").addEventListener("input", function (e) { setYear(+e.target.value); });
    $("x-sv-play").addEventListener("click", play);
    $("x-sv-area").addEventListener("change", function (e) { state.svArea = e.target.value; gsChart(); });
    el.querySelectorAll("[data-mode]").forEach(function (b) { b.addEventListener("click", function () { state.svMode = b.dataset.mode; view(el); }); });
    $("x-sv-chips").addEventListener("click", function (e) { var b = e.target.closest("[data-chip]"); if (b) pick(b.dataset.chip); });
    $("x-sv-crumbs").addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (b) pick(b.dataset.cat); });
    $("x-sv-bf").addEventListener("click", function (e) { var b = e.target.closest("[data-id]"); if (b) pick(b.dataset.id); });
    gsChart(); bfBuild(); panel();
    if (typeof SV.renderPartners === "function") SV.renderPartners($("x-sv-partners")); if (typeof SV.renderDigital === "function") SV.renderDigital($("x-sv-digital"));
  }
  E.register("services", view);
})();
