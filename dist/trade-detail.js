/* Trade by partner, part 2: what we trade with a partner, the commodities explorer, how trade has shifted, and notes. Uses E.TR from trade.js. */
(function () {
  "use strict";
  var E = window.EconApp; if (!E || !E.TR) return;
  var $ = E.$, esc = E.esc, t = E.t, nm = E.name, bdi = E.bdi, L = E.I18N, state = E.state, TR = E.TR;
  [
    ["tr.d.none", "Commodity detail covers the top 30 partners only.", "تقتصر تفاصيل السلع على أكبر 30 شريكًا تجاريًا."], ["tr.d.what", "What we trade", "ما نتبادله تجاريًا"],
    ["tr.d.whatSub", "Top 8 HS chapters, {year}: $bn and share of each flow. Select a chapter to explore it below.", "أكبر 8 فصول في النظام المنسق، {year}: بمليارات الدولارات والحصة من كل تدفق. اختر فصلًا لاستكشافه أدناه."],
    ["tr.d.src", "Source: UN Comtrade, US-reported, HS 2-digit, {year}; imports CIF", "المصدر: قاعدة بيانات الأمم المتحدة لإحصاءات تجارة السلع (UN Comtrade) وفق بيانات الولايات المتحدة، النظام المنسق بمستوى رقمين، {year}؛ الواردات بقيمة CIF"],
    ["tr.c.title", "What the United States buys and sells.", "ما تشتريه الولايات المتحدة وما تبيعه."],
    ["tr.c.sub", "{flow} by HS chapter, {year}. Select a tile for its history and partners.", "{flow} حسب فصول النظام المنسق، {year}. اختر مربعًا لعرض تطوره وشركائه."],
    ["tr.c.x", "Goods exports", "صادرات السلع"], ["tr.c.m", "Goods imports", "واردات السلع"], ["tr.c.ch", "Chapter {code}", "الفصل {code}"],
    ["tr.c.tile", "Chapter {code}, {name}: {value}, {share} of the total", "الفصل {code}، {name}: {value}، أي {share} من الإجمالي"],
    ["tr.c.tmAria", "Treemap: US {flow} by HS chapter, {year}", "مخطط شجري: {flow} الأمريكية حسب فصول النظام المنسق، {year}"],
    ["tr.c.cagrX", "Exports, growth per year {a}–{b}", "الصادرات، النمو السنوي {a}–{b}"], ["tr.c.cagrM", "Imports, growth per year {a}–{b}", "الواردات، النمو السنوي {a}–{b}"],
    ["tr.c.line", "Exports and imports of this chapter, {a}–{b}", "صادرات هذا الفصل ووارداته، {a}–{b}"],
    ["tr.c.lineUnit", "$bn per year · UN Comtrade, US-reported; imports CIF", "بمليارات الدولارات سنويًا · UN Comtrade وفق بيانات الولايات المتحدة؛ الواردات بقيمة CIF"],
    ["tr.c.who", "Who buys, who sells", "من يشتري ومن يبيع"], ["tr.c.buy", "Top buyers of US exports", "أكبر المشترين من الولايات المتحدة"], ["tr.c.sell", "Top sellers to the US", "أكبر البائعين للولايات المتحدة"],
    ["tr.c.whoNote", "Partner detail covers the top 30 partners, about {share} of US goods trade in {year}; shares are of the chapter's US total. Select a partner to open it.", "تغطي تفاصيل الشركاء أكبر 30 شريكًا، أي نحو {share} من تجارة السلع الأمريكية في {year}؛ والحصص من إجمالي الفصل للولايات المتحدة. اختر شريكًا لعرض تفاصيله."],
    ["tr.s.title", "How trade has shifted.", "كيف تحوّلت التجارة."],
    ["tr.s.sub", "Share of US total goods trade for the top 12 partners of {b}, {a} vs {b}. Select a name to open the partner.", "حصة أكبر 12 شريكًا في {b} من إجمالي تجارة السلع الأمريكية، {a} مقابل {b}. اختر اسمًا لعرض تفاصيل الشريك."],
    ["tr.s.aria", "Slope chart of partner shares of US goods trade, {a} vs {b}: {list}", "مخطط انحدار لحصص الشركاء من تجارة السلع الأمريكية، {a} مقابل {b}: {list}"],
    ["tr.s.up", "Share rose", "ارتفعت الحصة"], ["tr.s.down", "Share fell", "انخفضت الحصة"],
    ["tr.s.src", "Census, country.xlsx; exports plus imports as a share of the US total", "مكتب الإحصاء، country.xlsx؛ الصادرات مضافًا إليها الواردات كنسبة من إجمالي الولايات المتحدة"],
    ["tr.mo.title", "Goods exports and imports with the world, by month", "صادرات السلع ووارداتها مع العالم، شهريًا"],
    ["tr.mo.unit", "{a}–{b} · $bn per month, monthly, not seasonally adjusted, not annualized · Census", "{a}–{b} · بمليارات الدولارات شهريًا، بيانات شهرية غير معدّلة موسميًا وغير محوّلة إلى معدل سنوي · مكتب الإحصاء"],
    ["tr.mo.aria", "Monthly US goods trade, {a} to {b}; in {b} exports were {x} and imports {m}", "تجارة السلع الأمريكية الشهرية من {a} إلى {b}؛ في {b} بلغت الصادرات {x} والواردات {m}"],
    ["tr.n.title", "Notes on the trade data", "ملاحظات حول بيانات التجارة"], ["tr.n.read", "How to read it", "كيف تُقرأ البيانات"], ["tr.n.src", "Sources", "المصادر"],
    ["tr.n.goods", "Goods only: services trade by partner (BEA International Transactions) is not included yet.", "السلع فقط: لم تُدرج بعد تجارة الخدمات حسب الشريك (المعاملات الدولية لمكتب التحليل الاقتصادي)."],
    ["tr.n.basis", "Partner totals and history come from Census (exports f.a.s., general imports customs value). Commodity detail comes from UN Comtrade as reported by the US; Comtrade imports are CIF (include freight and insurance), about 2–3% above Census customs value, so commodity totals do not match partner totals exactly.", "تستند إجماليات الشركاء وتاريخها إلى مكتب الإحصاء (الصادرات بقيمة تسليم جانب السفينة، والواردات العامة بالقيمة الجمركية). وتستند تفاصيل السلع إلى UN Comtrade وفق بيانات الولايات المتحدة؛ وواردات Comtrade بقيمة CIF (تشمل الشحن والتأمين)، أي أعلى من القيمة الجمركية لمكتب الإحصاء بنحو 2–3%، ولذلك لا تتطابق إجماليات السلع مع إجماليات الشركاء تمامًا."],
    ["tr.n.ytd", "2026 is January–September only; compare it with January–September 2025, never with full years.", "بيانات 2026 تغطي يناير–سبتمبر فقط؛ وتُقارَن بيناير–سبتمبر 2025، لا بسنوات كاملة."],
    ["tr.n.flow", "Trade balance = exports − imports of goods (a flow, not a stock).", "الميزان التجاري = صادرات السلع − وارداتها (تدفق لا رصيد)."]
  ].forEach(function (r) { L.DICT.en[r[0]] = r[1]; L.DICT.ar[r[0]] = r[2]; });

  var CX = "var(--chart-1)", CM = "var(--chart-2)", H0 = 2015, H1 = 2025, Y0 = 2002, Y1 = 2025, charts = {}, BTN = "all:unset;cursor:pointer;text-decoration:underline";
  function D() { var d = TR.load(); if (d.hsYears) { H0 = d.hsYears[0]; H1 = d.hsYears[1]; } Y0 = d.years[0]; Y1 = d.years[1]; return d; }
  function money(v) { return TR.money ? TR.money(v) : E.bn(v); }
  function tot(v) { return v ? v.x + v.m : 0; }
  function last(a) { return a && a.length ? a[a.length - 1] : null; }
  function chName(ch) { var h = D().hs2[ch]; return h ? nm(h.name) : ch; }
  function kill(id) { if (charts[id]) { charts[id].destroy(); delete charts[id]; } }
  function cagr(a, n) { var s = a && a[0], e = last(a); return s > 0 && e > 0 ? Math.pow(e / s, 1 / n) - 1 : null; }
  function reduced() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function sumObj(o) { return Object.keys(o || {}).reduce(function (s, k) { return s + (o[k] || 0); }, 0); }
  function bars(list, max, flow, attr, mirror) { // two lists sit side by side; the mirrored one grows towards the middle
    return '<div class="x-trd-bars' + (mirror ? " is-mirror" : "") + '">' + list.map(function (z) {
      var v = money(z.v) + (z.share != null ? " · " + E.pct(z.share) : "");
      return '<button type="button" class="x-trd-bar' + (z.on ? " is-on" : "") + '" ' + attr + '="' + esc(z.k) + '" title="' + esc(z.full + " · " + v) + '"><span class="x-trd-n">' + (z.code ? bdi(esc(z.code)) + " " : "") + esc(z.label) +
        '</span><span class="x-trd-v">' + esc(v) + '</span><span class="x-trd-t"><span style="width:' + Math.max(1, z.v / max * 100).toFixed(1) + "%;background:" + (flow === "x" ? CX : CM) + '"></span></span></button>';
    }).join("") + "</div>";
  }
  function cols(hx, x, hm, m, attr) {
    var mx = Math.max(x.length ? x[0].v : 0, m.length ? m[0].v : 0, 1e-9);
    return '<div class="x-trd-cols"><div><p class="x-sub">' + esc(hx) + "</p>" + bars(x, mx, "x", attr, true) + '</div><div><p class="x-sub">' + esc(hm) + "</p>" + bars(m, mx, "m", attr, false) + "</div></div>";
  }
  function goCh(ch) {
    state.hsChapter = ch;
    if (TR._below && document.body.contains(TR._below)) { TR.renderBelow(TR._below); var c = $("x-trd-cx"); if (c && c.scrollIntoView) c.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }); }
  }
  function goP(k) { state.trSel = k; E.render(); var p = $("x-panel"); if (p && p.scrollIntoView) p.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" }); }

  TR.renderPartner = function (code, el) {
    if (!el) return;
    var d = D(), ph = d.partnerHs && d.partnerHs[code];
    if (!ph) { el.innerHTML = '<p class="fineprint">' + esc(t("tr.d.none")) + "</p>"; return; }
    var top = function (f) {
      var o = ph[f] || {}, s = sumObj(o);
      return Object.keys(o).filter(function (k) { return o[k] > 0; }).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 8)
        .map(function (k) { return { k: k, code: k, label: E.trunc(chName(k), 30), full: chName(k), v: o[k], share: s ? o[k] / s : null, on: k === state.hsChapter }; });
    };
    el.innerHTML = '<h3 style="margin-top:24px">' + esc(t("tr.d.what")) + '</h3><p class="x-sub">' + esc(t("tr.d.whatSub", { year: H1 })) + "</p>" +
      cols(t("tr.expTo"), top("x"), t("tr.impFrom"), top("m"), "data-ch") + '<p class="fineprint">' + esc(t("tr.d.src", { year: H1 })) + "</p>";
    el.querySelectorAll("[data-ch]").forEach(function (b) { b.addEventListener("click", function () { goCh(b.dataset.ch); }); });
  };

  function squarify(items, x, y, w, h) {
    var out = [], rest = items.slice(), total = E.sum(items.map(function (d) { return d.value; })) || 1, sc = (w * h) / total;
    rest.forEach(function (d) { d.area = d.value * sc; });
    function worst(row, side) { var s = E.sum(row.map(function (d) { return d.area; })), mx = 0, mn = Infinity; row.forEach(function (d) { mx = Math.max(mx, d.area); mn = Math.min(mn, d.area); }); return Math.max(side * side * mx / (s * s), (s * s) / (side * side * mn)); }
    function lay(row) {
      var s = E.sum(row.map(function (d) { return d.area; }));
      if (w >= h) { var cw = s / h, cy = y; row.forEach(function (d) { var hh = d.area / cw; out.push({ d: d, x: x, y: cy, w: cw, h: hh }); cy += hh; }); x += cw; w -= cw; }
      else { var ch = s / w, cx = x; row.forEach(function (d) { var ww = d.area / ch; out.push({ d: d, x: cx, y: y, w: ww, h: ch }); cx += ww; }); y += ch; h -= ch; }
    }
    var row = [];
    while (rest.length) { var side = Math.min(w, h), nx = rest[0]; if (!row.length || worst(row.concat([nx]), side) <= worst(row, side)) row.push(rest.shift()); else { lay(row); row = []; } }
    if (row.length) lay(row);
    return out;
  }
  function treemap(items, f, W, H) {
    var R = L.isRTL(), T = E.sum(items.map(function (d) { return d.value; })) || 1, an = R ? ' direction="rtl" text-anchor="start"' : "";
    return squarify(items, 0, 0, W, H).map(function (c, i) {
      var k = c.d.k, name = chName(k), share = E.pct(c.d.value / T), cx = R ? W - c.x - c.w : c.x, tx = (R ? cx + c.w - 8 : cx + 8).toFixed(1), txt = "";
      var label = t("tr.c.tile", { code: k, name: name, value: money(c.d.value), share: share });
      if (c.w > 60 && c.h > 30) { txt = '<text x="' + tx + '" y="' + (c.y + 18).toFixed(1) + '"' + an + ">" + esc(k + " " + E.trunc(name, Math.max(3, Math.floor((c.w - 30) / 6.6)))) + "</text>"; if (c.h > 48) txt += '<text class="x-tm__fig" x="' + tx + '" y="' + (c.y + 34).toFixed(1) + '"' + an + ">" + esc(money(c.d.value)) + (c.w > 120 ? " · " + esc(share) : "") + "</text>"; }
      return '<g class="x-tm__tile' + (k === state.hsChapter ? " is-sel" : "") + '" tabindex="0" role="button" aria-pressed="' + (k === state.hsChapter) + '" data-ch="' + k + '" aria-label="' + esc(label) + '"><title>' + esc(label) + '</title><rect x="' + cx.toFixed(1) + '" y="' + c.y.toFixed(1) + '" width="' + Math.max(0, c.w - 2).toFixed(1) + '" height="' + Math.max(0, c.h - 2).toFixed(1) + '" rx="6" style="fill:var(--chart-' + ((i % 7) + 1) + ')"/>' + txt + "</g>";
    }).join("");
  }
  function slope(base) {
    var d = D(), w = d.groups["0015"], R = L.isRTL(), top = TR.ranks(TR.codes, "total", Y1).slice(0, 12), Wd = 640, Hd = 440, pt = 36, pb = 16;
    var sh = function (k, y) { var a = tot(TR.xm(d.partners[k], y)), b = tot(TR.xm(w, y)); return b ? a / b : 0; };
    var rows = top.map(function (z) { return { k: z.k, a: sh(z.k, base), b: sh(z.k, Y1) }; }), hi = Math.max.apply(0, rows.map(function (r) { return Math.max(r.a, r.b); }).concat(0.01));
    var xa = R ? Wd - 150 : 150, xb = R ? 240 : Wd - 240, Yp = function (v) { return pt + (1 - v / hi) * (Hd - pt - pb); };
    var spread = function (key) { var s = rows.slice().sort(function (p, q) { return Yp(p[key]) - Yp(q[key]); }), prev = -1e9; s.forEach(function (r) { r[key + "y"] = Math.max(Yp(r[key]) + 4, prev + 14); prev = r[key + "y"]; }); };
    spread("a"); spread("b");
    var g = '<text x="' + xa + '" y="16" text-anchor="middle">' + base + '</text><text x="' + xb + '" y="16" text-anchor="middle">' + Y1 + "</text>" +
      '<line x1="' + xa + '" x2="' + xa + '" y1="' + pt + '" y2="' + (Hd - pb) + '" stroke="var(--stroke-secondary)"/><line x1="' + xb + '" x2="' + xb + '" y1="' + pt + '" y2="' + (Hd - pb) + '" stroke="var(--stroke-secondary)"/>';
    rows.forEach(function (r) {
      var up = r.b >= r.a, c = up ? "var(--chart-good)" : "var(--chart-bad)", n = nm(d.partners[r.k].name);
      g += '<line x1="' + xa + '" x2="' + xb + '" y1="' + Yp(r.a).toFixed(1) + '" y2="' + Yp(r.b).toFixed(1) + '" stroke="' + c + '" stroke-width="2"><title>' + esc(n + ": " + E.pct(r.a) + " → " + E.pct(r.b)) + "</title></line>" +
        '<circle cx="' + xa + '" cy="' + Yp(r.a).toFixed(1) + '" r="3" fill="' + c + '"/><circle cx="' + xb + '" cy="' + Yp(r.b).toFixed(1) + '" r="3" fill="' + c + '"/>' +
        '<text x="' + (R ? xa + 8 : xa - 8) + '" y="' + r.ay.toFixed(1) + '" text-anchor="' + (R ? "start" : "end") + '" class="x-trd-muted">' + esc(E.pct(r.a)) + "</text>" +
        '<text data-k="' + r.k + '" tabindex="0" role="button" x="' + (R ? xb - 8 : xb + 8) + '" y="' + r.by.toFixed(1) + '"' + (R ? ' direction="rtl"' : "") + ' text-anchor="start"><title>' + esc(t(up ? "tr.s.up" : "tr.s.down")) + "</title>" + esc(E.trunc(n, 22) + " · " + E.pct(r.b)) + "</text>";
    });
    var aria = t("tr.s.aria", { a: base, b: Y1, list: rows.map(function (r) { return nm(d.partners[r.k].name) + " " + E.pct(r.a) + " → " + E.pct(r.b); }).join("; ") });
    return '<p class="x-tr-key"><span><i style="background:var(--chart-good)"></i>' + esc(t("tr.s.up")) + '</span><span><i style="background:var(--chart-bad)"></i>' + esc(t("tr.s.down")) + "</span></p>" +
      '<div class="x-trd-slope"><svg dir="ltr" viewBox="0 0 ' + Wd + " " + Hd + '" role="img" aria-label="' + esc(aria) + '">' + g + "</svg></div>";
  }
  function moLabel(ym) { var p = ym.split("-"); return new Intl.DateTimeFormat(L.isRTL() ? "ar-u-nu-latn" : "en-US", { month: "short", year: "numeric" }).format(new Date(+p[0], +p[1] - 1, 1)); }
  function lineOpts(R) {
    return { scales: { x: { reverse: R }, y: { position: R ? "right" : "left", ticks: { callback: function (v) { return E.num(v); } } } },
      plugins: { legend: { rtl: R }, tooltip: { rtl: R, callbacks: { label: function (c) { return c.dataset.label + ": " + money(c.raw); } } } } };
  }
  function notes(d) {
    var keys = { goods: /^goods only/i, basis: /comtrade/i, ytd: /^2026/, flow: /balance/i };
    var li = (d.meta.notes || []).map(function (n) { var k = Object.keys(keys).filter(function (q) { return keys[q].test(n); })[0]; return "<li>" + (k ? esc(t("tr.n." + k)) : '<span lang="en" dir="ltr">' + esc(n) + "</span>") + "</li>"; }).join("");
    var srcs = (d.meta.sources || []).map(function (s) {
      return '<li><span lang="en" dir="ltr">' + esc(s.org) + (s.dataset ? " · " + esc(s.dataset) : "") + (s.released ? " · " + esc(s.released) : "") + "</span>" +
        (s.url ? ' · <a class="link" href="' + esc(s.url) + '" target="_blank" rel="noopener" dir="ltr">' + esc(String(s.url).replace(/^https?:\/\//, "").split("/")[0]) + "</a>" : "") + "</li>";
    }).join("");
    return '<section class="section" id="x-trd-notes"><div class="head"><h2>' + esc(t("tr.n.title")) + '</h2></div><div class="cards"><div><h3>' + esc(t("tr.n.read")) + "</h3><ul>" + li + "</ul></div><div><h3>" + esc(t("tr.n.src")) + "</h3><ul>" + srcs + "</ul></div></div></section>";
  }

  TR.renderBelow = function (el) {
    if (!el) return;
    TR._below = el;
    var d = D(), hs = d.hs2 || {}, R = L.isRTL(), f = state.trdFlow === "m" ? "m" : "x", ph = d.partnerHs || {}, P = Object.keys(ph);
    var items = Object.keys(hs).map(function (k) { return { k: k, value: last(hs[k][f]) }; }).filter(function (z) { return z.value > 0; }).sort(function (a, b) { return b.value - a.value; });
    if (!hs[state.hsChapter]) state.hsChapter = items.length ? items[0].k : null;
    if (!state.trdBase || state.trdBase < Y0 || state.trdBase >= Y1) state.trdBase = Y0;
    var ch = state.hsChapter, h = hs[ch], fl = t("tr.c." + f), W = Math.max(320, Math.round(el.clientWidth || 900)), H = Math.round(W * (W < 600 ? 0.9 : 0.5));
    var chip = function (k) { return '<button type="button" data-f="' + k + '" aria-pressed="' + (k === f) + '">' + esc(t("tr.m." + k)) + "</button>"; };
    var stat = function (fig, label) { return '<div class="stat"><span class="stat__fig">' + fig + '</span><span class="stat__label">' + esc(label) + "</span></div>"; };
    var html = '<section class="section" id="x-trd-cx"><div class="head"><h2>' + esc(t("tr.c.title")) + '</h2><p class="head__sub">' + esc(t("tr.c.sub", { flow: fl, year: H1 })) + "</p></div>" +
      '<div class="x-st-ctl" role="group">' + chip("x") + chip("m") + "</div>" +
      '<div class="x-tm-wrap"><svg class="x-tm" id="x-trd-tm" viewBox="0 0 ' + W + " " + H + '" role="group" aria-label="' + esc(t("tr.c.tmAria", { flow: fl, year: H1 })) + '">' + treemap(items, f, W, H) + "</svg></div>" +
      '<p class="fineprint">' + esc(t("tr.d.src", { year: H1 })) + "</p>";
    if (h) {
      var n = H1 - H0, xv = last(h.x), mv = last(h.m), cov = 0, wt = tot(TR.xm(d.groups["0015"], Y1));
      P.forEach(function (c) { cov += tot(TR.xm(d.partners[c], Y1)); });
      var who = function (q) { return P.filter(function (c) { return ph[c][q] && ph[c][q][ch] > 0 && d.partners[c]; }).sort(function (a, b) { return ph[b][q][ch] - ph[a][q][ch]; }).slice(0, 8)
        .map(function (c) { var v = ph[c][q][ch], nmP = nm(d.partners[c].name); return { k: c, label: E.trunc(nmP, 24), full: nmP, v: v, share: last(h[q]) ? v / last(h[q]) : null, on: c === state.trSel }; }); };
      html += '<h3 style="margin-top:24px">' + esc(t("tr.c.ch", { code: "\u0001" })).replace("\u0001", bdi(esc(ch))) + " · " + esc(chName(ch)) + "</h3>" +
        '<section class="stats">' + stat(esc(money(xv)), t("tr.h.x", { year: H1 })) + stat(esc(money(mv)), t("tr.h.m", { year: H1 })) +
        stat(esc(E.pct(cagr(h.x, n))), t("tr.c.cagrX", { a: H0, b: H1 })) + stat(esc(E.pct(cagr(h.m, n))), t("tr.c.cagrM", { a: H0, b: H1 })) + "</section>" +
        '<figure class="chart"><figcaption class="chart__cap">' + esc(t("tr.c.line", { a: H0, b: H1 })) + "<small>" + esc(t("tr.c.lineUnit")) + '</small></figcaption><div class="chart__canvas"><canvas id="x-trd-line" role="img" aria-label="' +
        esc(t("tr.sparkAria", { name: chName(ch), x: money(xv), m: money(mv), year: H1 })) + '"></canvas></div></figure>' +
        "<h3>" + esc(t("tr.c.who")) + "</h3>" + cols(t("tr.c.buy"), who("x"), t("tr.c.sell"), who("m"), "data-p") +
        '<p class="fineprint">' + esc(t("tr.c.whoNote", { share: E.pct(wt ? cov / wt : null, 0), year: Y1 })) + "</p>";
    }
    var yrs = ""; for (var y = Y0; y < Y1; y++) yrs += '<option value="' + y + '"' + (y === state.trdBase ? " selected" : "") + ">" + y + "</option>";
    var mo = d.monthly || [], m0 = mo[0], m1 = last(mo);
    html += '</section><section class="section" id="x-trd-shift"><div class="head"><h2>' + esc(t("tr.s.title")) + '</h2><p class="head__sub">' + esc(t("tr.s.sub", { a: state.trdBase, b: Y1 })) + "</p></div>" +
      '<div class="x-st-ctl"><label>' + esc(t("tr.base")) + ' <select class="x-field" id="x-trd-base">' + yrs + "</select></label></div>" + slope(state.trdBase) + '<p class="fineprint">' + esc(t("tr.s.src")) + "</p>" +
      (m1 ? '<figure class="chart"><figcaption class="chart__cap">' + esc(t("tr.mo.title")) + "<small>" + esc(t("tr.mo.unit", { a: moLabel(m0.ym), b: moLabel(m1.ym) })) + '</small></figcaption><div class="chart__canvas"><canvas id="x-trd-mo" role="img" aria-label="' +
        esc(t("tr.mo.aria", { a: moLabel(m0.ym), b: moLabel(m1.ym), x: money(m1.x), m: money(m1.m) })) + '"></canvas></div></figure>' : "") + "</section>" + notes(d);
    el.innerHTML = html;

    var re = function () { TR.renderBelow(el); };
    el.querySelectorAll("[data-f]").forEach(function (b) { b.addEventListener("click", function () { state.trdFlow = b.dataset.f; state.hsChapter = null; re(); }); });
    var tm = $("x-trd-tm");
    tm.addEventListener("click", function (e) { var g = e.target.closest("[data-ch]"); if (g) { state.hsChapter = g.dataset.ch; re(); } });
    tm.addEventListener("keydown", function (e) { var g = e.target.closest("[data-ch]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); state.hsChapter = g.dataset.ch; re(); } });
    el.querySelectorAll("button[data-p]").forEach(function (b) { b.addEventListener("click", function () { goP(b.dataset.p); }); });
    el.querySelectorAll("text[data-k]").forEach(function (n) {
      n.addEventListener("click", function () { goP(n.dataset.k); });
      n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goP(n.dataset.k); } });
    });
    $("x-trd-base").addEventListener("change", function (e) { state.trdBase = +e.target.value; re(); });
    kill("line"); kill("mo");
    if (!window.Chart) return;
    if (h && $("x-trd-line")) {
      var ys = h.x.map(function (_, i) { return String(H0 + i); });
      charts.line = new Chart($("x-trd-line"), { type: "line", data: { labels: ys, datasets: [{ label: t("tr.m.x"), data: h.x, borderColor: CX, pointRadius: 3 }, { label: t("tr.m.m"), data: h.m, borderColor: CM, pointRadius: 3 }] }, options: lineOpts(R) });
    }
    if (m1 && $("x-trd-mo")) charts.mo = new Chart($("x-trd-mo"), { type: "line", data: { labels: mo.map(function (r) { return moLabel(r.ym); }),
      datasets: [{ label: t("tr.m.x"), data: mo.map(function (r) { return r.x; }), borderColor: CX }, { label: t("tr.m.m"), data: mo.map(function (r) { return r.m; }), borderColor: CM }] }, options: lineOpts(R) });
  };

  // Methodology lists E.DATA.meta.sources; add the trade sources once.
  try {
    var ms = E.DATA.meta && E.DATA.meta.sources;
    if (ms) (D().meta.sources || []).forEach(function (s) { if (!ms.some(function (m) { return m.id === s.id && m.org === s.org; })) ms.push(s); });
  } catch (e) { /* the trade data block is missing; methodology keeps its own list */ }
})();
