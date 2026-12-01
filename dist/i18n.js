/* American Economy Explorer: localization (English + Arabic). Loaded before app.js. */
(function (root) {
  "use strict";
  var LRI = "\u2066", PDI = "\u2069";

  /* ---------- Dictionary: [key, English, Arabic] ---------- */
  var ROWS = [
    // Header and footer
    ["app.title", "American Economy Explorer", "مستكشف الاقتصاد الأمريكي"],
    ["app.subtitle", "Explore the complete structure of the United States economy.", "استكشف البنية الكاملة لاقتصاد الولايات المتحدة."],
    ["app.badge", "Data retrieved {date} · NIPA {vintage} vintage · I-O year {ioYear}", "تاريخ استرجاع البيانات {date} · إصدار NIPA لعام {vintage} · سنة جداول المدخلات والمخرجات {ioYear}"],
    ["app.year", "Year", "السنة"],
    ["app.theme", "Switch theme", "تبديل المظهر"],
    ["app.language", "Language", "اللغة"],
    ["app.footer", "Sources: U.S. Bureau of Economic Analysis, Bureau of Labor Statistics, U.S. Treasury.", "المصادر: مكتب التحليل الاقتصادي الأمريكي (BEA)، ومكتب إحصاءات العمل (BLS)، ووزارة الخزانة الأمريكية."],
    ["app.sections", "Sections", "الأقسام"],
    ["app.details", "Details", "التفاصيل"],

    // Navigation
    ["nav.overview", "Overview", "نظرة عامة"],
    ["nav.consumption", "Consumption", "الاستهلاك"],
    ["nav.industries", "Industries", "الصناعات"],
    ["nav.states", "States", "الولايات"],
    ["nav.trade", "Trade", "التجارة"],
    ["nav.services", "Services trade", "تجارة الخدمات"],
    ["nav.dollar", "Follow the Dollar", "تتبُّع الدولار"],
    ["nav.connections", "Industry Connections", "الترابطات بين الصناعات"],
    ["nav.income", "Income", "الدخل"],
    ["nav.history", "History & Compare", "التطور التاريخي والمقارنة"],
    ["nav.methodology", "Methodology", "المنهجية"],
    ["soon.title", "Coming in the next build", "قريبًا في الإصدار القادم"],
    ["soon.panel", "This section is coming in the next build. Overview and Follow the Dollar are ready now.", "سيُتاح هذا القسم في الإصدار القادم. أما قسما «نظرة عامة» و«تتبُّع الدولار» فمتاحان الآن."],

    // Units and general
    ["unit.bn", "bn", "مليار دولار"],
    ["unit.tn", "tn", "تريليون دولار"],
    ["unit.currentDollars", "current dollars", "بالدولار الجاري"],
    ["unit.ofGdp", "{pct} of GDP", "{pct} من الناتج المحلي الإجمالي"],
    ["unit.ofParent", "{pct} of parent", "{pct} من البند الأعلى"],
    ["unit.yoyNone", "YoY —", "التغير السنوي —"],
    ["unit.yoyUp", "Up {pct} from the previous year", "ارتفاع بنسبة {pct} عن العام السابق"],
    ["unit.yoyDown", "Down {pct} from the previous year", "انخفاض بنسبة {pct} عن العام السابق"],
    ["ui.back", "← {name}", "→ {name}"],
    ["ui.backTo", "← Back to {name}", "→ العودة إلى {name}"],
    ["date.quarter", "Q{q} {year}", "الربع {q} {year}"],

    // Accounting measures
    ["measure.finalExpenditure", "Final expenditure", "الإنفاق النهائي"],
    ["measure.valueAdded", "Value added", "القيمة المضافة (Value added)"],
    ["measure.grossOutput", "Gross output", "الناتج الإجمالي (Gross output)"],
    ["measure.modeled", "Modeled estimate", "تقدير مستند إلى نموذج"],

    // Overview
    ["overview.eyebrow", "Gross domestic product, {year}", "الناتج المحلي الإجمالي، {year}"],
    ["overview.gdpHero", "The U.S. economy in {year} produced {gdp}.", "بلغ الناتج المحلي الإجمالي للاقتصاد الأمريكي في عام {year} نحو {gdp}."],
    ["overview.gdpLabel", "{measure}, current dollars, NIPA Table {table}", "{measure} بالدولار الجاري، جدول NIPA رقم {table}"],
    ["overview.changeFrom", "Change from {year}", "التغير مقارنةً بعام {year}"],
    ["overview.barsTitle", "Where GDP goes: spending by type.", "أوجه استخدام الناتج المحلي الإجمالي: الإنفاق حسب النوع."],
    ["overview.barsSub", "Imports are subtracted. Select a bar for its parts.", "تُطرح الواردات من المجموع. اختر شريطًا لعرض مكوّناته."],
    ["overview.headlines", "Latest headline figures.", "أحدث المؤشرات الرئيسية."],
    ["overview.comp.DPCERC", "Consumption (PCE)", "الاستهلاك (PCE)"],
    ["overview.comp.A006RC", "Investment", "الاستثمار"],
    ["overview.comp.A822RC", "Government", "الإنفاق الحكومي"],
    ["overview.comp.B020RC", "Exports", "الصادرات"],
    ["overview.comp.B021RC", "Imports", "الواردات"],
    ["panel.tableLine", "NIPA Table {table} line {line}", "جدول NIPA رقم {table}، السطر {line}"],
    ["panel.history", "{range}, current dollars", "{range}، بالدولار الجاري"],
    ["panel.noDetail", "No further detail in this table.", "لا تتوفر تفاصيل إضافية في هذا الجدول."],
    ["panel.exploreConsumption", "Explore consumption →", "استكشف الاستهلاك ←"],
    ["panel.sparkLabel", "{name} history {range}", "{name}: السلسلة التاريخية {range}"],

    // Headline cards
    ["headline.gdp_q.label", "Nominal GDP, latest quarter", "الناتج المحلي الإجمالي الاسمي، أحدث ربع"],
    ["headline.gdp_q.unit", "Billions of dollars, seasonally adjusted annual rate", "مليارات الدولارات، بمعدل سنوي معدَّل موسميًا"],
    ["headline.gdp_q.period", "2026 Q3", "الربع الثالث 2026"],
    ["headline.gdp_q.note", "Annualized rate, not a quarterly dollar total", "معدل محسوب على أساس سنوي، وليس مجموعًا دولاريًا للربع"],
    ["headline.gdpr_q.label", "Real GDP, latest quarter", "الناتج المحلي الإجمالي الحقيقي، أحدث ربع"],
    ["headline.gdpr_q.unit", "Billions of chained 2017 dollars, SAAR", "مليارات الدولارات المتسلسلة لعام 2017، بمعدل سنوي معدَّل موسميًا (SAAR)"],
    ["headline.gdpr_q.period", "2026 Q3", "الربع الثالث 2026"],
    ["headline.gdpr_q.note", "", ""],
    ["headline.growth_q.label", "Real GDP growth, latest quarter", "نمو الناتج المحلي الإجمالي الحقيقي، أحدث ربع"],
    ["headline.growth_q.unit", "Percent change from preceding quarter, annualized", "نسبة التغير عن الربع السابق، محسوبة على أساس سنوي"],
    ["headline.growth_q.period", "2026 Q3", "الربع الثالث 2026"],
    ["headline.growth_q.note", "", ""],
    ["headline.growth_a.label", "Real GDP growth, 2025", "نمو الناتج المحلي الإجمالي الحقيقي، 2025"],
    ["headline.growth_a.unit", "Percent change from preceding year", "نسبة التغير عن السنة السابقة"],
    ["headline.growth_a.period", "Calendar 2025", "السنة الميلادية 2025"],
    ["headline.growth_a.note", "", ""],
    ["headline.gdppc.label", "GDP per capita, 2025", "نصيب الفرد من الناتج المحلي الإجمالي، 2025"],
    ["headline.gdppc.unit", "Current dollars", "بالدولار الجاري"],
    ["headline.gdppc.period", "Calendar 2025", "السنة الميلادية 2025"],
    ["headline.gdppc.note", "", ""],
    ["headline.pop.label", "Population (NIPA midperiod), 2025", "عدد السكان (منتصف الفترة وفق NIPA)، 2025"],
    ["headline.pop.unit", "Thousands of persons", "بآلاف الأشخاص"],
    ["headline.pop.period", "Calendar 2025", "السنة الميلادية 2025"],
    ["headline.pop.note", "", ""],
    ["headline.cpi_yoy.label", "CPI inflation, 12 months to Sep 2026", "التضخم وفق مؤشر أسعار المستهلك (CPI)، 12 شهرًا حتى سبتمبر 2026"],
    ["headline.cpi_yoy.unit", "Percent, Sep 2026 vs Sep 2025 (CPI-U, SA)", "نسبة مئوية، سبتمبر 2026 مقارنةً بسبتمبر 2025 (CPI-U، معدَّل موسميًا)"],
    ["headline.cpi_yoy.period", "September 2026", "سبتمبر 2026"],
    ["headline.cpi_yoy.note", "October 2025 CPI was never published, so an October-to-October change cannot be computed", "لم يُنشر مؤشر أسعار المستهلك لشهر أكتوبر 2025، ولذلك يتعذّر حساب التغير من أكتوبر إلى أكتوبر"],
    ["headline.payems.label", "Nonfarm payroll employment", "التوظيف في القطاعات غير الزراعية"],
    ["headline.payems.unit", "Thousands of jobs, SA", "بآلاف الوظائف، معدَّل موسميًا"],
    ["headline.payems.period", "October 2026", "أكتوبر 2026"],
    ["headline.payems.note", "", ""],
    ["headline.unrate.label", "Unemployment rate", "معدل البطالة"],
    ["headline.unrate.unit", "Percent, SA", "نسبة مئوية، معدَّلة موسميًا"],
    ["headline.unrate.period", "October 2026", "أكتوبر 2026"],
    ["headline.unrate.note", "", ""],
    ["headline.fy_rev.label", "Federal receipts, FY2026", "الإيرادات الفيدرالية، السنة المالية 2026"],
    ["headline.fy_rev.unit", "Billions of dollars", "مليارات الدولارات"],
    ["headline.fy_rev.period", "Federal fiscal year Oct 2025 to Sep 2026", "السنة المالية الفيدرالية أكتوبر 2025 – سبتمبر 2026"],
    ["headline.fy_rev.note", "Fiscal year, not calendar year", "سنة مالية، وليست سنة ميلادية"],
    ["headline.fy_out.label", "Federal outlays, FY2026", "النفقات الفيدرالية، السنة المالية 2026"],
    ["headline.fy_out.unit", "Billions of dollars", "مليارات الدولارات"],
    ["headline.fy_out.period", "Federal fiscal year Oct 2025 to Sep 2026", "السنة المالية الفيدرالية أكتوبر 2025 – سبتمبر 2026"],
    ["headline.fy_out.note", "Fiscal year. Includes transfers and interest, which are not part of GDP", "سنة مالية. تشمل المدفوعات التحويلية والفوائد، وهي ليست جزءًا من الناتج المحلي الإجمالي"],
    ["headline.fy_def.label", "Federal surplus or deficit, FY2026", "الفائض أو العجز الفيدرالي، السنة المالية 2026"],
    ["headline.fy_def.unit", "Billions of dollars (negative = deficit)", "مليارات الدولارات (القيمة السالبة = عجز)"],
    ["headline.fy_def.period", "Federal fiscal year Oct 2025 to Sep 2026", "السنة المالية الفيدرالية أكتوبر 2025 – سبتمبر 2026"],
    ["headline.fy_def.note", "Fiscal year", "سنة مالية"],
    ["headline.debt.label", "Total public debt outstanding", "إجمالي الدين العام القائم"],
    ["headline.debt.unit", "Billions of dollars (a stock, not an annual flow)", "مليارات الدولارات (رصيد قائم، وليس تدفقًا سنويًا)"],
    ["headline.debt.period", "End of 2026 Q2", "نهاية الربع الثاني 2026"],
    ["headline.debt.note", "Debt is a stock; it is not comparable to annual output", "الدين رصيد قائم، ولا يصح مقارنته بالناتج السنوي"],

    // Follow the Dollar
    ["dollar.kind.pce", "Consumer spending (PCE)", "الإنفاق الاستهلاكي الشخصي (PCE)"],
    ["dollar.kind.finaldemand", "Final demand categories", "فئات الطلب النهائي"],
    ["dollar.kind.commodity", "Commodities", "السلع والخدمات"],
    ["dollar.title", "What it takes to produce what you buy.", "ما يتطلّبه إنتاج ما تشتريه."],
    ["dollar.custom", "Custom $", "مبلغ آخر ($)"],
    ["dollar.search", "Search spending", "ابحث في بنود الإنفاق"],
    ["dollar.searchLabel", "Search spending categories", "البحث في فئات الإنفاق"],
    ["dollar.itemLabel", "Spending category", "فئة الإنفاق"],
    ["dollar.amountLabel", "Amount spent", "المبلغ المُنفَق"],
    ["dollar.headline", "{amount} of {item} requires {output} of output.", "يتطلّب إنفاق {amount} على «{item}» ناتجًا إجماليًا قدره {output}."],
    ["dollar.check", "Accounting check: {sum} of {amount}", "التحقق المحاسبي: {sum} من أصل {amount}"],
    ["dollar.totalOutput", "Total gross output required", "مجموع الناتج الإجمالي المطلوب"],
    ["dollar.direct", "Direct output", "الناتج المباشر"],
    ["dollar.indirect", "Indirect output from suppliers", "الناتج غير المباشر لدى الموردين"],
    ["dollar.vaUS", "Value added in the U.S.", "القيمة المضافة داخل الولايات المتحدة"],
    ["dollar.vaSplit", "Compensation {comp} · Taxes {tax} · Gross operating surplus {gos}", "تعويضات العاملين {comp} · الضرائب {tax} · إجمالي فائض التشغيل {gos}"],
    ["dollar.importedInputs", "Imported inputs", "المدخلات المستوردة"],
    ["dollar.importedFinal", "Imported final goods", "السلع النهائية المستوردة"],
    ["dollar.flowTitle", "From spending to the industries behind it.", "من الإنفاق إلى الصناعات التي تقف وراءه."],
    ["dollar.flowSub", "Link widths in dollars; percentages of the amount spent.", "عرض الروابط بالدولار، والنسب المئوية من المبلغ المُنفَق."],
    ["dollar.topTitle", "Top {n} industries by total output.", "أكبر {n} صناعة من حيث الناتج الكلي."],
    ["dollar.col.industry", "Industry", "الصناعة"],
    ["dollar.col.direct", "Direct", "مباشر"],
    ["dollar.col.indirect", "Indirect", "غير مباشر"],
    ["dollar.col.total", "Total", "الإجمالي"],
    ["dollar.col.va", "Value added", "القيمة المضافة"],
    ["dollar.col.comp", "Compensation", "تعويضات العاملين"],
    ["dollar.modelTitle", "How this is modeled.", "كيف بُني هذا التقدير."],
    ["dollar.explainer",
      "Modeled production requirements from BEA's {ioYear} input-output tables ({formula}), not a physical trace of a dollar. {go} exceeds the amount spent because intermediate production is counted at each stage, so it is not {gdp}; only {va} counts toward {gdp}. Assumes fixed {ioYear} coefficients and that imports are used in equal proportion by all users. Validated against BEA's published {tr} (max difference {tol}).",
      "هذه متطلبات إنتاج مُقدَّرة بالنموذج استنادًا إلى جداول المدخلات والمخرجات لعام {ioYear} الصادرة عن مكتب التحليل الاقتصادي (BEA) ({formula})، وليست تتبُّعًا فعليًا لمسار الدولار. ويتجاوز {go} المبلغ المُنفَق لأن الإنتاج الوسيط يُحتسب في كل مرحلة من مراحل الإنتاج، ولذلك فهو لا يمثّل {gdp}؛ إذ لا يُحتسب ضمن الناتج المحلي الإجمالي سوى {va}. ويفترض النموذج ثبات معاملات عام {ioYear}، وأن الواردات تُستخدم بالنسبة نفسها لدى جميع المستخدمين. وقد جرى التحقق من النتائج مقارنةً بجداول {tr} المنشورة من BEA (بأقصى فرق قدره {tol})."],
    ["sankey.spending", "Spending", "الإنفاق"],
    ["sankey.directHead", "Direct industries", "الصناعات المباشرة"],
    ["sankey.indirectHead", "Indirect: supplier industries", "غير المباشرة: الصناعات المورِّدة"],
    ["sankey.otherDirect", "Other direct industries", "صناعات مباشرة أخرى"],
    ["sankey.otherIndirect", "Other indirect", "صناعات غير مباشرة أخرى"],
    ["sankey.aria", "Spending of {amount} flows to {n} direct groups and {indirect} of supplier output", "يتدفق إنفاق قدره {amount} إلى {n} مجموعات مباشرة، ويولّد {indirect} من ناتج الصناعات المورِّدة"],
    ["item.kind", "{kind}", "{kind}"],
    ["item.spent", "{amount} spent in {year}, purchasers' prices", "{amount} أُنفقت في عام {year} بأسعار المشترين"],
    ["item.marginsHead", "Purchase price split into producer value and margins", "توزيع سعر الشراء بين قيمة المنتِج والهوامش"],
    ["item.margin.producers", "Producers", "قيمة المنتِج"],
    ["item.margin.transport", "Transport", "النقل"],
    ["item.margin.wholesale", "Wholesale", "تجارة الجملة"],
    ["item.margin.retail", "Retail", "تجارة التجزئة"],
    ["item.commodities", "Commodities bought, share of each dollar", "السلع والخدمات المشتراة، وحصة كل منها من الدولار الواحد"],

    // Consumption (NIPA Table 2.4.5U)
    ["pce.eyebrow", "Consumption · {year}", "الاستهلاك · {year}"],
    ["pce.heading", "{name}: {value}.", "{name}: {value}."],
    ["pce.subRoot", "What households spent it on. Select a tile to open its parts.", "أوجه إنفاق الأسر المعيشية. اختر مربعًا لعرض مكوّناته."],
    ["pce.subShare", "{pct} of all consumer spending. Select a tile to open its parts.", "يمثّل {pct} من إجمالي الإنفاق الاستهلاكي. اختر مربعًا لعرض مكوّناته."],
    ["pce.crumbsLabel", "Breadcrumbs", "مسار التنقل"],
    ["pce.crumbRoot", "U.S. GDP", "الناتج المحلي الإجمالي الأمريكي"],
    ["pce.searchPlaceholder", "Search {n} spending categories", "ابحث في {n} فئة من فئات الإنفاق"],
    ["pce.searchLabel", "Search consumption categories", "البحث في فئات الاستهلاك"],
    ["pce.in", "in {name}", "ضمن «{name}»"],
    ["pce.topLevel", "Top level", "المستوى الأعلى"],
    ["pce.searchMore", "{n} more; keep typing to narrow.", "{n} نتيجة أخرى؛ واصل الكتابة لتضييق نطاق البحث."],
    ["pce.searchNone", "No category matches.", "لا توجد فئة مطابقة."],
    ["pce.subtracted", "Less: subtracted from {name} (not drawn)", "يُطرح: بنود مخصومة من «{name}» (غير معروضة في المخطط)"],
    ["pce.negative", "Negative in {year} (not drawn)", "بنود سالبة في عام {year} (غير معروضة في المخطط)"],
    ["pce.residOver", "Note: the parts listed by BEA add up to {sum}, {diff} more than {name} ({value}). The difference is BEA's reconciliation residual; values are shown as published, not rescaled.",
      "ملاحظة: يبلغ مجموع المكوّنات التي ينشرها مكتب التحليل الاقتصادي (BEA) {sum}، أي بزيادة قدرها {diff} على «{name}» ({value}). ويمثّل هذا الفرق الفارقَ التوفيقي لدى BEA (Reconciliation residual)؛ وتُعرض القيم كما نُشرت دون إعادة تحجيم."],
    ["pce.residUnder", "The residual tile is {value}: the published total exceeds the sum of its published parts by more than {threshold}. Values are shown as published, not rescaled.",
      "يبلغ مربع الفارق {value}: إذ يتجاوز المجموع المنشور مجموعَ مكوّناته المنشورة بأكثر من {threshold}. وتُعرض القيم كما نُشرت دون إعادة تحجيم."],
    ["pce.residName", "Unallocated / BEA reconciliation residual", "غير موزَّع / الفارق التوفيقي لدى BEA"],
    ["pce.noDetail", "{name} has no further detail in this table.", "لا تتوفر تفاصيل إضافية لبند «{name}» في هذا الجدول."],
    ["pce.source", "Source: BEA, {table}. Current-dollar values in billions.", "المصدر: مكتب التحليل الاقتصادي (BEA)، {table}. القيم بمليارات الدولارات الجارية."],
    ["pce.tileLabel", "{name}, {value}, {share} of {parent}", "{name}، {value}، أي {share} من «{parent}»"],
    ["pce.tileLabelBare", "{name}, {value}", "{name}، {value}"],
    ["pce.tileOpen", "{label}. Open its parts", "{label}. اعرض مكوّناته"],
    ["pce.tileShow", "{label}. Show details", "{label}. اعرض التفاصيل"],
    ["pce.treemapLabel", "Treemap of {name} in {year}, {value}", "مخطط شجري مساحي (Treemap) لبند «{name}» في عام {year}، {value}"],
    ["pce.shareHeadRoot", "Consumer spending as a whole, {range}.", "الإنفاق الاستهلاكي ككل، {range}."],
    ["pce.shareHead", "How {name}'s share of consumer spending has changed since {year}.", "كيف تغيّرت حصة «{name}» من الإنفاق الاستهلاكي منذ عام {year}."],
    ["pce.shareCapRoot", "PCE is the whole, so its share stays at {pct}", "يمثّل الإنفاق الاستهلاكي الشخصي (PCE) المجموع كله، ولذلك تبقى حصته عند {pct}"],
    ["pce.shareCap", "{name} went from {a} of PCE in {y0} to {b} in {y1}", "انتقلت حصة «{name}» من {a} من الإنفاق الاستهلاكي الشخصي في عام {y0} إلى {b} في عام {y1}"],
    ["pce.shareUnit", "Share of personal consumption expenditures, current dollars, %", "الحصة من نفقات الاستهلاك الشخصي، بالدولار الجاري، %"],
    ["pce.shareSeries", "Share of PCE", "الحصة من الإنفاق الاستهلاكي الشخصي"],
    ["pce.shareTip", "{pct} of PCE", "{pct} من الإنفاق الاستهلاكي الشخصي"],
    ["pce.axisYear", "Year", "السنة"],
    ["pce.axisShare", "Share of PCE, %", "الحصة من الإنفاق الاستهلاكي الشخصي، %"],
    ["pce.noReal", "No real (chained-dollar) series for this line.", "لا تتوفر سلسلة حقيقية (بالدولار المتسلسل) لهذا البند."],
    ["pce.noValues", "No values for this series.", "لا تتوفر قيم لهذه السلسلة."],
    ["pce.histAriaReal", "{name} real spending, {range}, from {lo} to {hi}", "الإنفاق الحقيقي على «{name}»، {range}، من {lo} إلى {hi}"],
    ["pce.histAriaNominal", "{name} nominal spending, {range}, from {lo} to {hi}", "الإنفاق الاسمي على «{name}»، {range}، من {lo} إلى {hi}"],
    ["pce.histReal", "Chained 2017 $ · low {lo}, high {hi}", "بالدولار المتسلسل لعام 2017 · الأدنى {lo}، الأعلى {hi}"],
    ["pce.histNominal", "Current $ · low {lo}, high {hi}", "بالدولار الجاري · الأدنى {lo}، الأعلى {hi}"],
    ["pce.shareOf", "Share of {name}", "الحصة من «{name}»"],
    ["pce.subtractedTag", "Subtracted from it", "يُطرح منه"],
    ["pce.shareOfPce", "Share of PCE", "الحصة من الإنفاق الاستهلاكي الشخصي (PCE)"],
    ["pce.shareOfGdp", "Share of GDP", "الحصة من الناتج المحلي الإجمالي (GDP)"],
    ["pce.changeFrom", "Change from {year}", "التغير مقارنةً بعام {year}"],
    ["pce.nominalChip", "Nominal", "اسمي"],
    ["pce.realChip", "Real, chained 2017 $", "حقيقي، بالدولار المتسلسل لعام 2017"],
    ["pce.finalExp", "Final expenditure, current $", "الإنفاق النهائي، بالدولار الجاري"],
    ["pce.askShare", "How has its share of PCE changed since {year}?", "كيف تغيّرت حصته من الإنفاق الاستهلاكي الشخصي منذ عام {year}؟"],
    ["pce.askRel", "Which industries produce it?", "ما الصناعات التي تنتجه؟"],
    ["pce.follow", "Follow ${amount}", "تتبَّع {amount} دولار"],
    ["pce.followHere", "Follow ${amount} from here", "تتبَّع {amount} دولار من هذا البند"],
    ["pce.historyGroup", "History series", "السلسلة التاريخية"],
    ["pce.nominal", "Nominal", "اسمي"],
    ["pce.real", "Real", "حقيقي"],
    ["pce.sourceLine", "Source: NIPA Table {table}, line {line}, series code {code}", "المصدر: جدول NIPA رقم {table}، السطر {line}، رمز السلسلة {code}"],
    ["pce.sourceReal", " (real: Table {table}, {code})", " (السلسلة الحقيقية: الجدول {table}، {code})"],
    ["pce.relHead", "Related industries", "الصناعات المرتبطة"],
    ["pce.relHeadHow", "Related industries, {how}", "الصناعات المرتبطة، {how}"],
    ["pce.via", "via {name}", "عبر البند الأعلى «{name}»"],
    ["pce.combinedFrom", "combined from {n} bridge items below it, weighted by {year} spending", "مجمَّعة من {n} من بنود الربط التابعة له، ومرجَّحة بإنفاق عام {year}"],
    ["pce.relNote", "Direct industry shares of each purchaser dollar ({formula}), BEA {year} input-output bridge item \u201c{item}\u201d. Trade and transport margins count as retail, wholesale and transport industries.",
      "الحصص المباشرة للصناعات من كل دولار يدفعه المشتري ({formula})، وفق بند الربط «{item}» في جداول المدخلات والمخرجات لعام {year} الصادرة عن BEA. وتُحتسب هوامش التجارة والنقل ضمن صناعات تجارة التجزئة وتجارة الجملة والنقل."],
    ["pce.noBridge", "No input-output bridge item for this line.", "لا يوجد بند ربط في جداول المدخلات والمخرجات لهذا البند."],
    ["pce.combinedName", "{name} (combined)", "{name} (مجمَّع)"],
    ["pce.shortName.DNPIRC", "Final consumption expenditures of NPISHs", "نفقات الاستهلاك النهائي للمؤسسات غير الربحية التي تخدم الأسر (NPISHs)"],
    ["pce.sourceTable", "NIPA Table {t1} Personal Consumption Expenditures by Type of Product (real: Table {t2}, chained 2017 dollars)", "جدول NIPA رقم {t1}: نفقات الاستهلاك الشخصي حسب نوع المنتج (السلسلة الحقيقية: الجدول {t2}، بالدولار المتسلسل لعام 2017)"],
    ["pce.explainLine", "Line {line} of BEA Table {table}; part of {parent}.", "السطر {line} من جدول BEA رقم {table}؛ وهو جزء من «{parent}»."],

    // Consumption: hand-written explanations
    ["pce.explain.DPCERC", "Everything households and the nonprofits that serve them spend on goods and services. It is the largest part of GDP.",
      "كل ما تنفقه الأسر المعيشية والمؤسسات غير الهادفة للربح التي تخدمها على السلع والخدمات، وهو أكبر مكوّنات الناتج المحلي الإجمالي."],
    ["pce.explain.DGDSRC", "Physical products households buy, from cars and furniture to groceries, clothing and fuel.",
      "المنتجات المادية التي تشتريها الأسر المعيشية، من السيارات والأثاث إلى مواد البقالة والملابس والوقود."],
    ["pce.explain.DSERRC", "Spending on things that are performed rather than owned: housing, health care, travel, dining out, finance and more. Services are now about two thirds of consumer spending.",
      "الإنفاق على ما يُؤدَّى من أعمال لا على ما يُمتلك: السكن والرعاية الصحية والسفر وتناول الطعام خارج المنزل والخدمات المالية وغيرها. وتمثّل الخدمات حاليًا نحو ثلثي الإنفاق الاستهلاكي."],
    ["pce.explain.DDURRC", "Goods that last three years or more, such as cars, appliances, furniture and electronics. Purchases swing with credit conditions and confidence, so they are the most cyclical part of spending.",
      "السلع التي يدوم استعمالها ثلاث سنوات أو أكثر، مثل السيارات والأجهزة المنزلية والأثاث والإلكترونيات. وتتقلّب مشترياتها تبعًا لأوضاع الائتمان ومستوى الثقة، ولذلك فهي أكثر مكوّنات الإنفاق تأثرًا بالدورة الاقتصادية."],
    ["pce.explain.DNDGRC", "Goods used up quickly, such as food bought in stores, clothing, gasoline, medicines and household supplies.",
      "السلع التي تُستهلك سريعًا، مثل الأغذية المشتراة من المتاجر والملابس والبنزين والأدوية واللوازم المنزلية."],
    ["pce.explain.DMOTRC", "New and net used cars and light trucks bought by households, plus parts and accessories. Used vehicles count only as dealer margins and net purchases from businesses, not sales between households.",
      "السيارات والشاحنات الخفيفة الجديدة، وصافي المستعمل منها، التي تشتريها الأسر المعيشية، إضافةً إلى قطع الغيار والملحقات. ولا تُحتسب المركبات المستعملة إلا بقدر هوامش الوكلاء وصافي المشتريات من قطاع الأعمال، دون المبيعات بين الأسر."],
    ["pce.explain.DFXARC", "Groceries and drinks bought to eat or drink at home, including alcohol and food grown and eaten on farms. Restaurant meals are counted under Food services instead.",
      "مواد البقالة والمشروبات المشتراة لاستهلاكها في المنزل، بما فيها المشروبات الكحولية والأغذية التي تُنتَج وتُستهلك في المزارع. أما وجبات المطاعم فتُحتسب ضمن «خدمات الطعام»."],
    ["pce.explain.DGOERC", "Motor fuel, lubricants and heating fuels bought by households. Prices drive most year-to-year swings, so nominal and real growth often diverge sharply here.",
      "وقود المركبات ومواد التشحيم وأنواع وقود التدفئة التي تشتريها الأسر المعيشية. وتعود معظم التقلبات من سنة إلى أخرى إلى الأسعار، ولذلك كثيرًا ما يتباين النمو الاسمي والنمو الحقيقي هنا تباينًا حادًا."],
    ["pce.explain.DHUTRC", "Rent, the rental value of owner-occupied homes, and utilities. It includes imputed rent of owner-occupied housing: what homeowners would pay to rent their own homes, which is not a cash payment.",
      "الإيجارات، والقيمة الإيجارية للمساكن التي يشغلها مالكوها، والمرافق. ويشمل ذلك الإيجار المحتسب للمساكن التي يشغلها مالكوها: أي ما كان أصحاب المساكن سيدفعونه لاستئجار مساكنهم، وهو ليس مدفوعًا نقديًا."],
    ["pce.explain.DHLCRC", "Doctor, dentist, hospital and nursing-home services and other care for households. It includes services paid by insurers and government (such as Medicare and Medicaid) on households' behalf, not only out-of-pocket spending.",
      "خدمات الأطباء وأطباء الأسنان والمستشفيات ودور رعاية المسنين، وغيرها من خدمات الرعاية المقدَّمة للأسر المعيشية. ويشمل ذلك الخدمات التي تدفعها شركات التأمين والحكومة نيابةً عن الأسر (مثل برنامجَي Medicare وMedicaid)، لا ما تدفعه الأسر من مالها الخاص فحسب."],
    ["pce.explain.DTRSRC", "Car repair, leasing and other motor vehicle services, plus public transportation such as air travel, rail, buses, taxis and ride-hailing.",
      "إصلاح السيارات وتأجيرها وغير ذلك من خدمات المركبات، إضافةً إلى النقل العام كالسفر الجوي والسكك الحديدية والحافلات وسيارات الأجرة وخدمات النقل عبر التطبيقات."],
    ["pce.explain.DRCARC", "Admissions, memberships, streaming and other audio-video services, gambling and other leisure activities.",
      "رسوم الدخول والعضويات، وخدمات البث وغيرها من الخدمات السمعية والبصرية، والمقامرة، وسائر الأنشطة الترفيهية."],
    ["pce.explain.DFSARC", "Meals and drinks at restaurants, bars and cafeterias, plus hotels, motels and other lodging.",
      "الوجبات والمشروبات في المطاعم والحانات والمقاصف، إضافةً إلى الفنادق والموتيلات وغيرها من أماكن الإقامة."],
    ["pce.explain.DIFSRC", "Bank fees, brokerage commissions, and life, health, home and auto insurance. It includes financial services furnished without payment, an imputed value for services banks provide in exchange for paying lower interest on deposits.",
      "الرسوم المصرفية وعمولات الوساطة، والتأمين على الحياة والصحة والمساكن والسيارات. ويشمل ذلك الخدمات المالية المقدَّمة دون مقابل صريح، وهي قيمة محتسبة للخدمات التي تقدّمها المصارف لقاء دفعها فائدة أدنى على الودائع."],
    ["pce.explain.DELCRC", "Electricity bought by households for their homes. It is the largest utility bill in most households.",
      "الكهرباء التي تشتريها الأسر المعيشية لمساكنها، وهي أكبر فاتورة مرافق لدى معظم الأسر."],
    ["pce.explain.DHCERC", "Services bought by households themselves (or on their behalf), before adding the spending of nonprofits that serve households.",
      "الخدمات التي تشتريها الأسر المعيشية بنفسها (أو التي تُشترى نيابةً عنها)، قبل إضافة إنفاق المؤسسات غير الهادفة للربح التي تخدم الأسر."],
    ["pce.explain.DNPIRC", "What nonprofits such as charities, private universities and religious groups spend serving households, net of what households pay them directly. BEA counts this as consumption by the households they serve.",
      "ما تنفقه المؤسسات غير الهادفة للربح، كالجمعيات الخيرية والجامعات الخاصة والهيئات الدينية، على خدمة الأسر المعيشية، مخصومًا منه ما تدفعه الأسر لها مباشرةً. ويحتسب مكتب التحليل الاقتصادي (BEA) هذا الإنفاق استهلاكًا للأسر التي تخدمها هذه المؤسسات."],

    // Industries (BEA GDP by Industry)
    ["ind.eyebrow", "Industries · {year}", "الصناعات · {year}"],
    ["ind.heading", "{name}: {value} of value added.", "«{name}»: {value} من القيمة المضافة."],
    ["ind.sub", "Select a tile to open its parts.", "اختر مربعًا لعرض مكوّناته."],
    ["ind.subShare", "{pct} of GDP. Select a tile to open its parts.", "يمثّل {pct} من الناتج المحلي الإجمالي. اختر مربعًا لعرض مكوّناته."],
    ["ind.crumbsLabel", "Breadcrumbs", "مسار التنقل"],
    ["ind.searchPlaceholder", "Search {n} industries", "ابحث في {n} صناعة"],
    ["ind.searchLabel", "Search industries", "البحث في الصناعات"],
    ["ind.searchNone", "No industry matches.", "لا توجد صناعة مطابقة."],
    ["ind.noDetail", "{name} has no further detail in this table.", "لا تتوفر تفاصيل إضافية لـ«{name}» في هذا الجدول."],
    ["ind.negative", "Zero or negative in {year} (not drawn)", "بنود صفرية أو سالبة في عام {year} (غير معروضة في المخطط)"],
    ["ind.cmpHead", "Compare industries, {range}.", "مقارنة الصناعات، {range}."],
    ["ind.source", "Source: BEA GDP by Industry, tables {t1}, {t2}, {t3} and {t4}. Current dollars, billions.", "المصدر: بيانات الناتج المحلي الإجمالي حسب الصناعة الصادرة عن مكتب التحليل الاقتصادي (BEA)، الجداول {t1} و{t2} و{t3} و{t4}. القيم بمليارات الدولارات الجارية."],
    ["ind.ofGdp", "{pct} of GDP", "{pct} من الناتج المحلي الإجمالي"],
    ["ind.tileLabel", "{name}, {value}, {share} of GDP", "{name}، {value}، أي {share} من الناتج المحلي الإجمالي"],
    ["ind.tileLabelBare", "{name}, {value}", "{name}، {value}"],
    ["ind.tileOpen", "{label}. Open its parts", "{label}. اعرض مكوّناته"],
    ["ind.tileShow", "{label}. Show details", "{label}. اعرض التفاصيل"],
    ["ind.treemapLabel", "Treemap of {name} in {year}", "مخطط شجري مساحي (Treemap) لـ«{name}» في عام {year}"],
    ["ind.noData", "No data for this series.", "لا تتوفر بيانات لهذه السلسلة."],
    ["ind.chartAria", "{names}, {range}", "{names}، {range}"],
    ["ind.measure", "Measure", "المقياس"],
    ["ind.mode.share", "Share of GDP", "الحصة من الناتج المحلي الإجمالي"],
    ["ind.cmpEmpty", "Select an industry and use “Add to compare” in the panel. Up to {n}.", "اختر صناعةً ثم استخدم زر «إضافة إلى المقارنة» في لوحة التفاصيل. الحد الأقصى {n} صناعات."],
    ["ind.remove", "Remove", "إزالة"],
    ["ind.removeLabel", "Remove {name} from the comparison", "إزالة «{name}» من المقارنة"],
    ["ind.notComparable", "{go} includes {ii} and is not comparable to {va} or {gdp}.", "يشمل {go} {ii}، ولذلك لا تصح مقارنته مع {va} ولا مع {gdp}."],
    ["ind.in", "in {name}", "ضمن «{name}»"],
    ["ind.underlying", "underlying detail (BEA flags lower quality)", "تفاصيل أساسية (يصنّفها BEA على أنها أقل جودة)"],
    ["ind.vaLabel", "{va} · BEA GDP by Industry, table {table}, current $", "{va} · الناتج المحلي الإجمالي حسب الصناعة الصادر عن BEA، الجدول {table}، بالدولار الجاري"],
    ["ind.shareOfGdp", "Share of GDP", "الحصة من الناتج المحلي الإجمالي (GDP)"],
    ["ind.changeFrom", "Change from {year}", "التغير مقارنةً بعام {year}"],
    ["ind.goNote", "{table}, includes {ii} — not {gdp}", "{table}، يشمل {ii}، وليس {gdp}"],
    ["ind.vaRatio", "Value added / gross output", "نسبة القيمة المضافة إلى الناتج الإجمالي"],
    ["ind.incomeHead", "Income split of {va} ({table})", "توزيع {va} حسب عناصر الدخل ({table})"],
    ["ind.ofVa", "{pct} of VA", "{pct} من القيمة المضافة"],
    ["ind.addCmp", "Add to compare", "إضافة إلى المقارنة"],
    ["ind.ioLink", "Suppliers & customers (I-O {year})", "الموردون والعملاء (جداول المدخلات والمخرجات {year})"],
    ["ind.follow", "Follow ${amount} of its product", "تتبَّع {amount} دولار من منتَجها"],
    ["ind.via", "via {name}", "عبر البند الأعلى «{name}»"],
    ["ind.lineLevel", "Line {line}, {level}", "السطر {line}، {level}"],
    ["ind.level.summary", "published summary", "ملخص منشور"],
    ["ind.level.underlying", "underlying detail (BEA: lower quality, not published in main tables)", "تفاصيل أساسية (وفق BEA: أقل جودة، وغير منشورة في الجداول الرئيسية)"],

    // Industry Connections (BEA input-output)
    ["conn.eyebrow", "Industry Connections · input-output {year}", "الترابطات بين الصناعات · جداول المدخلات والمخرجات {year}"],
    ["conn.industry", "Industry", "الصناعة"],
    ["conn.view", "View", "طريقة العرض"],
    ["conn.tab.sup", "Suppliers", "الموردون"],
    ["conn.tab.cus", "Customers", "العملاء"],
    ["conn.tab.net", "Network", "الشبكة"],
    ["conn.tab.dep", "Depends on it", "الصناعات المعتمدة عليها"],
    ["conn.vaShare", "Value added share of output", "حصة القيمة المضافة من الناتج"],
    ["conn.compShare", "Compensation share", "حصة تعويضات العاملين"],
    ["conn.importShare", "Imported-input share", "حصة المدخلات المستوردة"],
    ["conn.published", "Published", "منشور"],
    ["conn.modeled", "Modeled", "نموذجي"],
    ["conn.badgeSup", "BEA {useTable} {year}, direct purchases", "{useTable} لعام {year} الصادر عن BEA، المشتريات المباشرة"],
    ["conn.badgeCus", "BEA {useTable} {year}, industries and final demand", "{useTable} لعام {year} الصادر عن BEA، الصناعات والطلب النهائي"],
    ["conn.badgeDir", "domestic {dr}", "{dr} من الإنتاج المحلي"],
    ["conn.badgeTot", "Leontief {tr}", "{tr} وفق نموذج ليونتيف (Leontief)"],
    ["conn.badgeNet", "domestic {dr} × {year} output", "{dr} من الإنتاج المحلي × ناتج عام {year}"],
    ["conn.select", "Select {name}", "اختر «{name}»"],
    ["conn.cents", "{n}¢", "{n} سنت"],
    ["conn.ofPurchases", "{pct} of purchases", "{pct} من المشتريات"],
    ["conn.supHead", "What {name} buys from other industries.", "ما تشتريه صناعة «{name}» من الصناعات الأخرى."],
    ["conn.supNote", "Total intermediate purchases {value}. Commodities named like an industry link to it.", "إجمالي المشتريات الوسيطة {value}. وترتبط كل سلعة تحمل اسم صناعةٍ ما بتلك الصناعة."],
    ["conn.ofUse", "{pct} of use", "{pct} من الاستخدام"],
    ["conn.fdName", "{name} (final demand)", "{name} (الطلب النهائي)"],
    ["conn.cusHead", "Who buys {name}.", "من يشتري «{name}»."],
    ["conn.cusNote", "Main product of this industry. Total use {value}, imports excluded.", "المنتَج الرئيسي لهذه الصناعة. إجمالي الاستخدام {value}، باستثناء الواردات."],
    ["conn.perOutput", "per $1 of output", "لكل دولار من الناتج"],
    ["conn.dirHead", "Domestic output needed directly per $1 of {name} output.", "الناتج المحلي المطلوب مباشرةً لكل دولار من ناتج «{name}»."],
    ["conn.dirNote", "All domestic inputs together: {value} per $1.", "مجموع المدخلات المحلية: {value} لكل دولار."],
    ["conn.perFinal", "per $1 of final demand", "لكل دولار من الطلب النهائي"],
    ["conn.totHead", "Total output needed across the economy per $1 of {name}.", "إجمالي الناتج المطلوب في الاقتصاد كله لكل دولار من «{name}»."],
    ["conn.totNote", "Counts suppliers, their suppliers and so on. All industries: {value} per $1.", "يشمل الموردين وموردي الموردين وهكذا. جميع الصناعات: {value} لكل دولار."],
    ["conn.boughtFrom", "of its output, bought from {name}", "من ناتجها، تشتريها من «{name}»"],
    ["conn.depHead", "Industries that lean most on {name}.", "الصناعات الأكثر اعتمادًا على «{name}»."],
    ["conn.depNote", "Direct purchases from this industry as a share of each buyer's gross output.", "المشتريات المباشرة من هذه الصناعة كنسبة من الناتج الإجمالي لكل مشترٍ."],
    ["conn.netHead", "The industries closest to {name}.", "الصناعات الأوثق ارتباطًا بـ«{name}»."],
    ["conn.netSup", "Suppliers →", "الموردون ←"],
    ["conn.netCus", "→ Customers", "← العملاء"],
    ["conn.netAria", "Top suppliers and customers of {name}, line width in dollars", "أكبر الموردين والعملاء لـ«{name}»، ويمثّل عرض الخط القيمة بالدولار"],
    ["conn.netNote", "Left: top {n} domestic suppliers. Right: top {n} industry customers. Line width is proportional to dollars, {year}. Select a node to recentre.", "على اليمين: أكبر {n} موردين محليين. وعلى اليسار: أكبر {n} عملاء من الصناعات. ويتناسب عرض الخط مع القيمة بالدولار لعام {year}. اختر عقدةً لجعلها في المركز."],
    ["conn.mainProduct", "Main product: {name} ({pct} of the market for it).", "المنتَج الرئيسي: «{name}» ({pct} من سوقه)."],
    ["conn.pubLead", "Published purchases", "المشتريات المنشورة"],
    ["conn.pubText", "come from BEA's {year} {useTable}: actual transactions recorded between industries and final users.", "مصدرها {useTable} لعام {year} الصادر عن BEA، وهي معاملات فعلية مسجّلة بين الصناعات والمستخدمين النهائيين."],
    ["conn.modLead", "Modeled requirements", "المتطلبات النموذجية"],
    ["conn.modText", "are derived from those tables. They assume fixed {year} coefficients and that imports are used in equal proportions by every buyer.", "مشتقّة من تلك الجداول، وتفترض ثبات معاملات عام {year}، وأن الواردات تُستخدم بالنسب نفسها لدى جميع المشترين."],
    ["conn.follow", "Follow ${amount} of its product", "تتبَّع {amount} دولار من منتَجها"],
    ["conn.openTree", "Open in Industries tree", "فتح في شجرة الصناعات"],

    // Methodology
    ["meth.eyebrow", "Methodology", "المنهجية"],
    ["meth.title", "Where the numbers come from, and how they fit together.", "مصادر الأرقام وكيف تترابط فيما بينها."],
    ["meth.sub", "Sources, accounting rules, the input-output model, live checks, limitations and a glossary.", "المصادر، والقواعد المحاسبية، ونموذج المدخلات والمخرجات، والفحوص الآنية، وحدود البيانات، ومسرد المصطلحات."],
    ["meth.jump", "On this page", "في هذه الصفحة"],
    ["meth.nav.sources", "Sources", "المصادر"],
    ["meth.nav.rules", "Accounting rules", "القواعد المحاسبية"],
    ["meth.nav.model", "Input-output model", "نموذج المدخلات والمخرجات"],
    ["meth.nav.validation", "Validation", "التحقق من النموذج"],
    ["meth.nav.checks", "Integrity checks", "فحوص السلامة"],
    ["meth.nav.limits", "Limitations", "حدود البيانات"],
    ["meth.nav.glossary", "Glossary", "مسرد المصطلحات"],
    ["meth.src.title", "{n} published sources, each linked to the original dataset.", "عدد المصادر المنشورة: {n}، ولكلٍّ منها رابط إلى مجموعة البيانات الأصلية."],
    ["meth.src.sub", "Organizations, datasets, table IDs and links stay in English, as published.", "تُعرض أسماء الجهات ومجموعات البيانات ورموز الجداول والروابط بالإنجليزية كما نُشرت."],
    ["meth.f.dataset", "Dataset", "مجموعة البيانات"],
    ["meth.f.tables", "Tables", "الجداول"],
    ["meth.f.unit", "Unit", "الوحدة"],
    ["meth.f.frequency", "Frequency", "التواتر"],
    ["meth.f.scope", "Coverage", "النطاق"],
    ["meth.f.classification", "Classification", "التصنيف"],
    ["meth.f.observations", "Observations", "عدد المشاهدات"],
    ["meth.f.vintage", "Vintage", "الإصدار"],
    ["meth.f.retrieved", "Retrieved", "تاريخ الاسترجاع"],
    ["meth.f.note", "Note", "ملاحظة"],
    ["meth.f.url", "Link", "الرابط"],
    ["meth.rules.title", "Nine rules for reading the figures correctly.", "تسع قواعد لقراءة الأرقام قراءةً صحيحة."],
    ["meth.r.approaches.h", "Three approaches, one GDP", "ثلاثة مناهج لناتج واحد"],
    ["meth.r.approaches.b", "The {exp}, the {prod} (the sum of {va}) and the {inc} each measure the same {gdp}. They are alternative measurements and are never added together.", "يقيس كلٌّ من {exp} و{prod} (مجموع {va}) و{inc} {gdp} ذاته. فهي قياسات بديلة للقيمة نفسها، ولا يجوز جمعها مطلقًا."],
    ["meth.r.gross.h", "Gross output is not GDP", "الناتج الإجمالي ليس الناتج المحلي الإجمالي"],
    ["meth.r.gross.b", "{go} = {va} + {ii}. Each industry's output already includes what it bought from other industries, so summing gross output counts the same inputs more than once.", "{go} = {va} + {ii}. ولما كان ناتج كل صناعة يتضمن ما اشترته من الصناعات الأخرى، فإن جمع الناتج الإجمالي يحتسب المدخلات ذاتها أكثر من مرة."],
    ["meth.r.final.h", "Final demand vs intermediate purchases", "الطلب النهائي مقابل المشتريات الوسيطة"],
    ["meth.r.final.b", "{fd} is spending by end users: households, business investment, government and foreign buyers. What one industry buys from another to make its own output is {ii}; it reaches GDP only through the value of the final product.", "{fd} هو إنفاق المستخدمين النهائيين: الأسر، والاستثمار التجاري، والحكومة، والمشترين الأجانب. أما ما تشتريه صناعة من أخرى لإنتاج ناتجها فهو {ii}، ولا يدخل في الناتج المحلي الإجمالي إلا من خلال قيمة المنتَج النهائي."],
    ["meth.r.imports.h", "Imports are subtracted", "الواردات تُطرح"],
    ["meth.r.imports.b", "In the expenditure approach, {imports} are subtracted because spending on them is not U.S. production. In the same way, imported intermediate inputs are not domestic {va}.", "في نهج الإنفاق تُطرح {imports} لأن الإنفاق عليها لا يمثّل إنتاجًا أمريكيًا. وبالمثل، فإن المدخلات الوسيطة المستوردة ليست {va} محلية."],
    ["meth.r.fiscal.h", "Calendar year vs federal fiscal year", "السنة الميلادية مقابل السنة المالية الاتحادية"],
    ["meth.r.fiscal.b", "National accounts here are by {cy}. The federal {fy} runs from October to September (FY2025 is October 2024 to September 2025), so budget totals do not match calendar-year totals.", "تُعرض الحسابات القومية هنا بحسب {cy}. أما {fy} الاتحادية فتمتد من أكتوبر إلى سبتمبر (فالسنة المالية 2025 تمتد من أكتوبر 2024 إلى سبتمبر 2025)، ولذلك لا تتطابق مجاميع الموازنة مع مجاميع السنة الميلادية."],
    ["meth.r.saar.h", "Quarterly figures are annual rates", "الأرقام الفصلية معدلات سنوية"],
    ["meth.r.saar.b", "Quarterly figures are {saar}: the quarter's pace expressed as a full year, not the quarter's total. Average four quarters for a year; never add them.", "الأرقام الفصلية {saar}، أي وتيرة الربع معبَّرًا عنها على أساس سنة كاملة، وليست مجموع الربع. ويُحسب متوسط الأرباع الأربعة للحصول على قيمة السنة، ولا تُجمع."],
    ["meth.r.stocks.h", "Stocks vs flows", "الأرصدة مقابل التدفقات"],
    ["meth.r.stocks.b", "{stocks} are levels at a point in time: national debt, household wealth, stock market capitalization. {flows} happen over a period: GDP, income, spending, the deficit. Debt to GDP compares a stock with a yearly flow.", "{stocks} مستويات في لحظة زمنية محددة، مثل الدين الوطني وثروة الأسر والقيمة السوقية للأسهم. أما {flows} فتحدث خلال فترة زمنية، مثل الناتج المحلي الإجمالي والدخل والإنفاق والعجز. ونسبة الدين إلى الناتج تقارن رصيدًا بتدفق سنوي."],
    ["meth.r.real.h", "Nominal vs real", "القيم الاسمية مقابل الحقيقية"],
    ["meth.r.real.b", "Nominal values are in current dollars. Real values are in {chained} and remove price change. Chained components are not additive: real parts do not sum exactly to the real total.", "القيم الاسمية بالدولار الجاري، أما القيم الحقيقية فبـ{chained} وتستبعد أثر تغيّر الأسعار. والمكوّنات المتسلسلة غير قابلة للجمع، إذ لا يساوي مجموع الأجزاء الحقيقية الإجمالي الحقيقي تمامًا."],
    ["meth.r.vintage.h", "Data vintages", "إصدارات البيانات"],
    ["meth.r.vintage.b", "NIPA tables and GDP by industry come from the 2026 annual update. The {io} use data year 2023 from BEA's 2024 release, and the {bridge} is for 2023. Model totals therefore do not exactly match current NIPA figures.", "جداول NIPA والناتج المحلي الإجمالي حسب الصناعة مأخوذة من التحديث السنوي لعام 2026. أما {io} فتعتمد بيانات سنة 2023 من إصدار BEA لعام 2024، و{bridge} لعام 2023. ولذلك لا تتطابق مجاميع النموذج تمامًا مع أرقام NIPA الحالية."],
    ["meth.m.title", "The input-output model, step by step.", "نموذج المدخلات والمخرجات خطوةً بخطوة."],
    ["meth.m.sub", "The textbook form is {formula}. The explorer implements it in BEA's industry-by-commodity form.", "الصيغة المرجعية هي {formula}، ويطبّقها المستكشف بصيغة «الصناعة حسب السلعة» المعتمدة لدى BEA."],
    ["meth.m.col.formula", "Formula", "الصيغة"],
    ["meth.m.col.means", "What it means", "المعنى"],
    ["meth.m.B", "Commodity inputs per $1 of industry output: the {use} divided by each industry's output g.", "مدخلات السلع لكل دولار من ناتج الصناعة: {use} مقسومًا على ناتج كل صناعة g."],
    ["meth.m.D", "{ms}: each industry's share of each commodity's output, from the Make table V divided by commodity output q.", "{ms}: حصة كل صناعة من ناتج كل سلعة، من جدول العرض V مقسومًا على ناتج السلعة q."],
    ["meth.m.m", "Import share of each commodity's domestic supply.", "حصة الواردات من المعروض المحلي لكل سلعة."],
    ["meth.m.Bd", "Domestic inputs only, with imports removed in the same share for every user.", "المدخلات المحلية فقط، بعد استبعاد الواردات بالحصة نفسها لدى كل مستخدم."],
    ["meth.m.TR", "{tr} by industry per $1 of domestic final demand for each commodity: the {leontief} in industry-by-commodity form.", "{tr} حسب الصناعة لكل دولار من الطلب النهائي المحلي على كل سلعة، أي {leontief} بصيغة الصناعة حسب السلعة."],
    ["meth.m.va", "{va} generated in the U.S. by industry output x.", "{va} المتولدة في الولايات المتحدة من ناتج الصناعات x."],
    ["meth.m.mi", "Imported intermediate inputs used along the supply chain.", "المدخلات الوسيطة المستوردة المستخدمة على امتداد سلسلة الإمداد."],
    ["meth.m.split", "Before the model runs, each commodity's final demand y is split into imports (m·y), which leave the U.S. economy, and domestic demand ((1−m)·y).", "قبل تشغيل النموذج، يُقسَم الطلب النهائي على كل سلعة y إلى واردات (m·y) تخرج من الاقتصاد الأمريكي، وطلب محلي ((1−m)·y)."],
    ["meth.m.assumeHead", "Hark modeling assumptions", "افتراضات النمذجة لدى Hark"],
    ["meth.m.assumeSub", "These are Hark's modeling choices, not BEA methods.", "هذه خيارات نمذجة اعتمدتها Hark، وليست من منهجيات BEA."],
    ["meth.m.a1", "Fixed 2023 coefficients: input recipes and market shares do not change with scale or prices.", "ثبات معاملات عام 2023: لا تتغير تركيبة المدخلات ولا حصص السوق بتغيّر الحجم أو الأسعار."],
    ["meth.m.a2", "Imports of each commodity are used in equal proportion by every buyer, industry or final user.", "تُستخدم واردات كل سلعة بالنسبة نفسها لدى جميع المشترين، صناعاتٍ كانوا أم مستخدمين نهائيين."],
    ["meth.m.a3", "{bridge} retail margins go to motor vehicle dealers for vehicles and parts, to food stores for off-premises food, to other retail for fuels, and otherwise to general merchandise and other retail in proportion to PCE shares.", "تُوزَّع هوامش التجزئة في {bridge} على وكلاء السيارات للمركبات وقطعها، وعلى متاجر الأغذية للأغذية المستهلكة خارج المنشأة، وعلى تجارة التجزئة الأخرى للوقود، وفيما عدا ذلك على متاجر السلع العامة وتجارة التجزئة الأخرى بحسب حصص الإنفاق الاستهلاكي الشخصي."],
    ["meth.m.a4", "{bridge} transport margins are spread across freight modes in proportion to PCE shares.", "تُوزَّع هوامش النقل في {bridge} على وسائط الشحن بحسب حصص الإنفاق الاستهلاكي الشخصي."],
    ["meth.v.title", "How closely the model matches BEA's own tables.", "مدى تطابق النموذج مع جداول BEA المنشورة."],
    ["meth.v.maxDiff", "Largest absolute difference from BEA's published Industry-by-Commodity {tr}, 2023", "أكبر فرق مطلق عن جدول {tr} (الصناعة حسب السلعة) المنشور من BEA لعام 2023"],
    ["meth.v.min", "Lowest accounting total per $1", "أدنى مجموع محاسبي لكل دولار"],
    ["meth.v.max", "Highest accounting total per $1", "أعلى مجموع محاسبي لكل دولار"],
    ["meth.v.note", "Per-dollar accounting: for $1 of final demand, U.S. value added + imported inputs + imports for final use should equal $1.", "المحاسبة لكل دولار: لكل دولار من الطلب النهائي، يجب أن يساوي مجموعُ القيمة المضافة الأمريكية والمدخلات المستوردة والواردات للاستخدام النهائي دولارًا واحدًا."],
    ["meth.c.title", "Live checks, computed in your browser when this page loaded.", "فحوص آنية أجراها متصفحك عند تحميل هذه الصفحة."],
    ["meth.c.sub", "Each parent should equal the signed sum of its children, within $0.1 bn or 0.5%, whichever is larger.", "يجب أن يساوي كل بند أعلى المجموع الجبري لبنوده الفرعية، بهامش 0.1 مليار دولار أو 0.5%، أيهما أكبر."],
    ["meth.c.gdp", "GDP tree, Table 1.1.5", "شجرة الناتج المحلي الإجمالي، الجدول 1.1.5"],
    ["meth.c.pce", "Consumption tree, Table 2.4.5U", "شجرة الاستهلاك، الجدول 2.4.5U"],
    ["meth.c.gdi", "Income tree (GDI)", "شجرة الدخل (GDI)"],
    ["meth.c.ind", "Industry tree, value added", "شجرة الصناعات، القيمة المضافة"],
    ["meth.c.dollar", "Follow the Dollar identity, {n} items", "متطابقة «تتبُّع الدولار»، {n} بندًا"],
    ["meth.c.counts", "{pass} passed · {flag} flagged", "{pass} ناجحة · {flag} مُعلَّمة"],
    ["meth.c.range", "$1 traces to {min} – {max}, within 0.01¢ required", "الدولار الواحد يُتتبَّع إلى {min} – {max}، والهامش المطلوب 0.01 سنت"],
    ["meth.c.ok", "✓ Passed", "✓ ناجح"],
    ["meth.c.flag", "⚠ {n} flagged", "⚠ {n} مُعلَّمة"],
    ["meth.c.absent", "Not in this dataset", "غير متوفرة في هذه البيانات"],
    ["meth.c.flagHead", "Flagged items, largest gap per item, top {n}", "البنود المُعلَّمة، أكبر فجوة لكل بند، أعلى {n}"],
    ["meth.c.none", "No gaps beyond tolerance.", "لا توجد فجوات تتجاوز الهامش المسموح."],
    ["meth.c.col.item", "Item", "البند"],
    ["meth.c.col.tree", "Tree", "الشجرة"],
    ["meth.c.col.year", "Year", "السنة"],
    ["meth.c.col.gap", "Gap", "الفجوة"],
    ["meth.c.panel", "Run on load, in your browser.", "أُجريت عند التحميل، في متصفحك."],
    ["meth.l.title", "What the explorer does not cover yet.", "ما لا يغطيه المستكشف حتى الآن."],
    ["meth.l.missingHead", "Not yet included", "غير مدرج بعد"],
    ["meth.l.state", "State and regional data", "بيانات الولايات والأقاليم"],
    ["meth.l.partners", "Trade partners by country", "الشركاء التجاريون حسب الدولة"],
    ["meth.l.federal", "Detailed federal programs and agencies", "تفاصيل البرامج والهيئات الاتحادية"],
    ["meth.l.jobs", "Employment by industry", "التوظيف حسب الصناعة"],
    ["meth.l.detailHead", "Level of detail", "مستوى التفصيل"],
    ["meth.l.io", "The {io} are at the 71-industry summary level, so a detailed industry such as semiconductors maps to its parent I-O industry.", "{io} على المستوى الملخّص المؤلف من 71 صناعة، ولذلك تُنسب الصناعات التفصيلية، كأشباه الموصلات، إلى الصناعة الأم في جداول المدخلات والمخرجات."],
    ["meth.l.pce", "PCE detail beyond Table 2.4.5U is available only in benchmark years.", "لا تتوفر تفاصيل الإنفاق الاستهلاكي الشخصي بما يتجاوز الجدول 2.4.5U إلا في السنوات المرجعية."],
    ["meth.g.title", "Key terms, defined.", "تعريف المصطلحات الرئيسية."],
    ["meth.g.pair", "{a} vs {b}", "{a} مقابل {b}"],
    ["meth.g.or", "{a} ({b})", "{a}، أو {b}"],
    ["meth.g.gdp", "The market value of all final goods and services produced in the United States in a period.", "القيمة السوقية لجميع السلع والخدمات النهائية المنتَجة في الولايات المتحدة خلال فترة زمنية محددة."],
    ["meth.g.realNominal", "Nominal GDP is measured at current prices. Real GDP removes price change, here in chained 2017 dollars, so it tracks volume.", "يُقاس الناتج الاسمي بالأسعار الجارية، أما الناتج الحقيقي فيستبعد أثر تغيّر الأسعار، ويُعرض هنا بالدولار المتسلسل لعام 2017، فيعكس الحجم الفعلي."],
    ["meth.g.valueAdded", "An industry's gross output minus its intermediate inputs: its contribution to GDP, paid out as compensation, taxes on production and gross operating surplus.", "الناتج الإجمالي للصناعة مطروحًا منه مدخلاتها الوسيطة، وهو إسهامها في الناتج المحلي الإجمالي، ويتوزع على تعويضات العاملين والضرائب على الإنتاج وفائض التشغيل الإجمالي."],
    ["meth.g.grossOutput", "An industry's total sales or receipts, including the inputs it bought from other industries.", "إجمالي مبيعات الصناعة أو إيراداتها، بما في ذلك المدخلات التي اشترتها من الصناعات الأخرى."],
    ["meth.g.intermediateInputs", "Goods and services used up in producing other goods and services, such as energy, materials and business services.", "السلع والخدمات المستهلكة في إنتاج سلع وخدمات أخرى، كالطاقة والمواد وخدمات الأعمال."],
    ["meth.g.finalDemand", "Purchases by end users: consumption, investment, government, and exports less imports. Its total is GDP.", "مشتريات المستخدمين النهائيين: الاستهلاك والاستثمار والإنفاق الحكومي وصافي الصادرات. ومجموعها هو الناتج المحلي الإجمالي."],
    ["meth.g.pce", "Spending by households and the nonprofits that serve them on goods and services; the largest part of GDP.", "إنفاق الأسر والمؤسسات غير الربحية التي تخدمها على السلع والخدمات، وهو المكوّن الأكبر للناتج المحلي الإجمالي."],
    ["meth.g.gpdi", "Spending on equipment, software, structures and new homes, plus the change in business inventories.", "الإنفاق على المعدات والبرمجيات والمباني والمساكن الجديدة، مضافًا إليه التغير في مخزونات المنشآت."],
    ["meth.g.ioTables", "BEA tables showing what each industry buys from every other industry, and who buys each commodity.", "جداول تصدرها BEA تبيّن ما تشتريه كل صناعة من سائر الصناعات، ومن يشتري كل سلعة."],
    ["meth.g.multipliers", "Ratios of total activity to an initial change in spending. The explorer shows requirements (output needed per $1 of final demand), not policy multipliers, which also depend on prices, capacity and induced spending.", "نسب النشاط الكلي إلى تغيّر أولي في الإنفاق. ويعرض المستكشف المتطلبات (الناتج اللازم لكل دولار من الطلب النهائي)، لا مضاعِفات السياسات التي تتوقف أيضًا على الأسعار والطاقة الإنتاجية والإنفاق المستحث."],
    ["meth.g.importsExports", "Exports are U.S. goods and services sold abroad; imports are foreign goods and services bought here. Net exports are exports minus imports.", "الصادرات سلع وخدمات أمريكية تُباع في الخارج، والواردات سلع وخدمات أجنبية تُشترى داخل الولايات المتحدة. وصافي الصادرات هو الصادرات مطروحًا منها الواردات."],
    ["meth.g.inflation", "The rate at which the general price level rises, measured by price indexes such as the PCE price index or the CPI.", "معدل ارتفاع المستوى العام للأسعار، ويُقاس بمؤشرات الأسعار مثل مؤشر أسعار الإنفاق الاستهلاكي الشخصي أو مؤشر أسعار المستهلك (CPI)."],
    ["meth.g.fiscalDeficit", "The amount by which federal outlays exceed receipts in a fiscal year: a flow.", "المقدار الذي تتجاوز به النفقات الاتحادية الإيرادات خلال سنة مالية، وهو تدفق."],
    ["meth.g.nationalDebt", "Total federal debt outstanding at a point in time: a stock, built up from past deficits.", "إجمالي الدين الاتحادي القائم في لحظة زمنية محددة، وهو رصيد تراكم من العجوزات السابقة."]
  ];
  var DICT = { en: {}, ar: {} };
  ROWS.forEach(function (r) { DICT.en[r[0]] = r[1]; if (r[2] != null) DICT.ar[r[0]] = r[2]; });

  /* Technical terms: [English, Arabic]. In Arabic, the English term follows in parentheses. */
  var TERMS = {
    gdp: ["GDP", "الناتج المحلي الإجمالي", "GDP"],
    valueAdded: ["value added", "القيمة المضافة", "Value added"],
    grossOutput: ["Gross output", "الناتج الإجمالي", "Gross output"],
    intermediateInputs: ["intermediate inputs", "المدخلات الوسيطة", "Intermediate inputs"],
    finalDemand: ["final demand", "الطلب النهائي", "Final demand"],
    pce: ["PCE", "الإنفاق الاستهلاكي الشخصي", "PCE"],
    saar: ["SAAR", "معدل سنوي معدل موسميًا", "SAAR"],
    chained2017: ["chained 2017 dollars", "الدولار المتسلسل لعام 2017", "chained 2017 dollars"],
    totalRequirements: ["total requirements", "متطلبات الإنتاج الكلية", "Total requirements"],
    directRequirements: ["direct requirements", "متطلبات الإنتاج المباشرة", "Direct requirements"],
    compensation: ["compensation of employees", "تعويضات العاملين", "Compensation of employees"],
    taxesLessSubsidies: ["taxes on production and imports less subsidies", "الضرائب على الإنتاج والواردات مطروحًا منها الإعانات", "Taxes on production and imports less subsidies"],
    grossOperatingSurplus: ["gross operating surplus", "فائض التشغيل الإجمالي", "Gross operating surplus"],
    useTable: ["Use table", "جدول الاستخدام", "Use table"],
    realGdp: ["real GDP", "الناتج المحلي الإجمالي الحقيقي", "Real GDP"],
    nominalGdp: ["nominal GDP", "الناتج المحلي الإجمالي الاسمي", "Nominal GDP"],
    gpdi: ["gross private domestic investment", "إجمالي الاستثمار المحلي الخاص", "Gross private domestic investment"],
    capitalFormation: ["capital formation", "تكوين رأس المال", "Capital formation"],
    ioTables: ["input-output tables", "جداول المدخلات والمخرجات", "Input-output tables"],
    multipliers: ["multipliers", "المضاعِفات", "Multipliers"],
    imports: ["imports", "الواردات", "Imports"],
    exports: ["exports", "الصادرات", "Exports"],
    inflation: ["inflation", "التضخم", "Inflation"],
    fiscalDeficit: ["fiscal deficit", "العجز المالي", "Fiscal deficit"],
    nationalDebt: ["national debt", "الدين الوطني", "National debt"],
    expenditureApproach: ["expenditure approach", "نهج الإنفاق", "Expenditure approach"],
    productionApproach: ["production approach", "نهج الإنتاج", "Production approach"],
    incomeApproach: ["income approach", "نهج الدخل", "Income approach"],
    calendarYear: ["calendar year", "السنة الميلادية", "Calendar year"],
    fiscalYear: ["fiscal year", "السنة المالية", "Fiscal year"],
    stocks: ["stocks", "الأرصدة", "Stocks"],
    flows: ["flows", "التدفقات", "Flows"],
    leontief: ["Leontief inverse", "معكوس ليونتيف", "Leontief inverse"],
    marketShares: ["market shares", "حصص السوق", "Market shares"],
    pceBridge: ["PCE bridge", "جدول ربط الإنفاق الاستهلاكي الشخصي", "PCE bridge"]
  };

  var AR_QUARTERS = ["الأول", "الثاني", "الثالث", "الرابع"];
  var warned = {}, NAMES_AR = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isAr() { return I18N.lang === "ar"; }
  function warnOnce(k) { if (!warned[k]) { warned[k] = 1; if (root.console) console.warn("[i18n] missing Arabic for '" + k + "', using English"); } }

  function t(key, vars, fallback) {
    var s;
    if (isAr() && has(DICT.ar, key)) s = DICT.ar[key];
    else if (has(DICT.en, key)) { s = DICT.en[key]; if (isAr()) warnOnce(key); }
    else { s = fallback != null ? fallback : key; if (isAr() || fallback == null) warnOnce(key); }
    return vars ? s.replace(/\{(\w+)\}/g, function (m, k) { return has(vars, k) ? String(vars[k]) : m; }) : s;
  }
  function term(key) {
    var e = TERMS[key]; if (!e) return key;
    return isAr() ? e[1] + " (" + e[2] + ")" : e[0];
  }
  function loadNames() {
    if (NAMES_AR) return NAMES_AR;
    NAMES_AR = {};
    try { var el = root.document && root.document.getElementById("names-ar"); if (el && el.textContent.trim()) NAMES_AR = JSON.parse(el.textContent); } catch (e) { if (root.console) console.warn("[i18n] names_ar.json could not be parsed", e); }
    return NAMES_AR;
  }
  function name(n) { if (n == null) return ""; if (!isAr()) return n; var a = loadNames()[n]; return a || n; }
  function nameBi(n) {
    if (n == null) return "";
    var a = isAr() ? loadNames()[n] : null;
    return a ? "<span>" + esc(a) + '</span><small lang="en" dir="ltr">' + esc(n) + "</small>" : esc(n);
  }

  /* ---------- Formatting: figures stay Latin digits in both languages ---------- */
  var nf = {};
  function fmt(d) {
    var k = I18N.lang + d;
    return nf[k] || (nf[k] = new Intl.NumberFormat(isAr() ? "ar" : "en-US", { numberingSystem: "latn", minimumFractionDigits: d, maximumFractionDigits: d }));
  }
  function ltr(s) { return isAr() ? LRI + s + PDI : s; }            // plain-text isolate (works in SVG and attributes)
  function bdi(html) { return '<bdi dir="ltr">' + html + "</bdi>"; } // HTML isolate for codes, IDs, table numbers
  function sign(v) { return v < 0 ? "−" : ""; }
  function fmtNum(v, d) { if (v == null || !isFinite(v)) return "—"; d = d || 0; var r = +Math.abs(v).toFixed(d); return ltr((r ? sign(v) : "") + fmt(d).format(r)); }
  function fmtPct(v, d) { if (v == null || !isFinite(v)) return "—"; d = d == null ? 1 : d; var r = +Math.abs(v * 100).toFixed(d); return ltr((r ? sign(v) : "") + fmt(d).format(r) + "%"); }
  function fmtUSD(v) { if (v == null || !isFinite(v)) return "—"; var a = Math.abs(v); return ltr((v < -1e-9 ? "−" : "") + "$" + fmt(a >= 10000 ? 0 : 2).format(a)); }
  function fmtBn(v) {
    if (v == null || !isFinite(v)) return "—";
    var a = Math.abs(v), tn = a >= 1000, fig = fmt(tn ? 2 : 1).format(tn ? a / 1000 : a), unit = t(tn ? "unit.tn" : "unit.bn");
    return isAr() ? ltr(sign(v) + fig) + " " + unit : sign(v) + "$" + fig + " " + unit;
  }
  function fmtRange(a, b) { return ltr(a + "–" + b); }
  function fmtDate(iso) {
    if (iso == null) return "";
    var s = String(iso), m = s.match(/^(\d{4})[\s-]?Q([1-4])$/i);
    if (m) return isAr() ? "الربع " + AR_QUARTERS[m[2] - 1] + " " + m[1] : t("date.quarter", { q: m[2], year: m[1] });
    m = s.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if (!m) return s;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, m[3] ? +m[3] : 1)), o = { numberingSystem: "latn", timeZone: "UTC", year: "numeric", month: isAr() ? "long" : "short" };
    if (m[3]) o.day = "numeric";
    return new Intl.DateTimeFormat(isAr() ? "ar" : "en-US", o).format(d);
  }

  /* ---------- Language state ---------- */
  function fromHash() {
    var h = root.location ? root.location.hash : "", m = h.match(/[?&#]lang=(en|ar)\b/);
    if (!m) { // also accept ?lang=ar in the query string, as the README documents
      var q = root.location ? root.location.search.match(/[?&]lang=(en|ar)\b/) : null;
      return q ? q[1] : null;
    }
    try { // keep routing hashes clean; the language lives in memory from here on
      var clean = h.replace(/[?&]lang=(en|ar)\b/, "").replace(/^#lang=(en|ar)\b/, "#").replace(/\?$/, "");
      root.history.replaceState(null, "", clean === "#" ? root.location.pathname + root.location.search : clean);
    } catch (e) {}
    return m[1];
  }
  function apply() {
    var d = root.document && root.document.documentElement;
    if (d) { d.lang = I18N.lang; d.dir = I18N.dir(); }
    nf = {};
  }
  function setLang(l) {
    I18N.lang = l === "ar" ? "ar" : "en";
    apply();
    if (root.EconApp && root.EconApp.render) root.EconApp.render();
  }

  var I18N = {
    lang: "en", DICT: DICT, TERMS: TERMS,
    dir: function () { return I18N.lang === "ar" ? "rtl" : "ltr"; },
    isRTL: function () { return I18N.lang === "ar"; },
    t: t, term: term, name: name, nameBi: nameBi, esc: esc, ltr: ltr, bdi: bdi,
    fmtNum: fmtNum, fmtPct: fmtPct, fmtUSD: fmtUSD, fmtBn: fmtBn, fmtDate: fmtDate, fmtRange: fmtRange,
    setLang: setLang,
    syncFromHash: function () { var l = fromHash(); if (l && l !== I18N.lang) { I18N.lang = l; apply(); return true; } return false; }
  };
  I18N.lang = fromHash() || "en";
  apply();
  root.I18N = I18N;
})(typeof window !== "undefined" ? window : globalThis);
