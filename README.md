# American Economy Explorer · مستكشف الاقتصاد الأمريكي

An interactive, bilingual (English / العربية, full RTL) explorer of the US economy built only from official statistics (BEA, BLS, Census, UN Comtrade).

## Sections
- GDP and its three accounting approaches (never added together)
- Consumer spending (PCE), income, industries, input–output connections ("Follow the Dollar")
- States: GDP, income, jobs, industry specialization, 1997–2025
- Trade in goods by partner (Census, UN Comtrade)
- Services trade (BEA International Services expanded tables): categories, partners, goods vs services, digital economy. Cross-border trade only; affiliate-supplied services are a separate measure and not included
- History, global search, methodology and sources

## Structure
- `site/`: the static site. Serve it with any static server (e.g. `python3 -m http.server` inside `site/`) and open `index.html`. Add `?lang=ar` for Arabic.
- `pipeline/`: Python scripts that download and transform the official source files into the site's JSON data files. Raw downloads are not committed.

## Data rules
Every figure carries its source, year, unit and methodology. Missing values are shown as "not published". No API keys are stored in this repository.
