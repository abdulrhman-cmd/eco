import openpyxl, json, re, numpy as np
from nipa import reg, data, table

OUT = {}
Y0 = 1997

def num(x):
    if x is None: return None
    if isinstance(x, (int, float)): return float(x)
    s = str(x).replace(',', '').strip()
    try: return float(s)
    except: return None

# ---------- NIPA trees ----------
def nipa_tree(tid, real_tid=None, y0=Y0, y1=2025, cut=None, rename=None, neg=()):
    rows = table(tid)
    seen=set(); rr=[]
    for r in rows:
        if cut and r[0] >= cut: continue
        if r[1] in seen:
            rr.append((r[0], r[1] + '@' + str(r[0])) + tuple(r[2:])); continue
        seen.add(r[1]); rr.append(r)
    rows = rr
    codes_in = {r[1]: r for r in rows}
    real = {}
    if real_tid:
        for r in table(real_tid):
            real.setdefault(r[0], r[1])
    nodes = []
    for (ln, code, label, metric, scale, parents) in rows:
        cands = [codes_in[p] for p in parents.split('|') if p in codes_in and codes_in[p][0] < ln]
        par = max(cands)[1] if cands else None
        vals = data.get(code.split('@')[0], {})
        series = [round(vals[y] / 1000, 1) if y in vals else None for y in range(y0, y1 + 1)]
        rc = real.get(ln)
        rseries = None
        if rc and data.get(rc):
            rv = data[rc]
            rseries = [round(rv[y] / 1000, 1) if y in rv else None for y in range(y0, y1 + 1)]
        name = re.sub(r'\s*\(\d+\)\s*$', '', label.strip())
        if rename and code in rename: name = rename[code]
        sign = -1 if (name.startswith('Less:') or code in neg) else 1
        nodes.append(dict(id=code, line=ln, crossListed=('@' in code), name=name, parent=par, sign=sign, v=series, real=rseries, realCode=rc))
    return nodes

gdp = nipa_tree('T10105', 'T10106', 1929, 2025, rename={'A019RC':'Net exports of goods and services','B021RC':'Less: Imports of goods and services','A822RC':'Government consumption expenditures and gross investment'}, neg=('B021RC',))
pce = nipa_tree('U20405', 'U20406', 1997, 2025, cut=369)
gdi = nipa_tree('T11000', None, 1929, 2025, rename={'A107RC':'Less: Subsidies','A024RC':'Private','A264RC':'Government','A262RC':'Consumption of fixed capital','A030RC':'Statistical discrepancy (GDP minus GDI is shown separately)'})
OUT['gdpTree'] = dict(table='NIPA Table 1.1.5 Gross Domestic Product (real: Table 1.1.6, chained 2017 dollars)', years=[1929, 2025], unit='Billions of current dollars, annual', nodes=gdp)
OUT['pceTree'] = dict(table='NIPA Table 2.4.5U Personal Consumption Expenditures by Type of Product (real: Table 2.4.6U, chained 2017 dollars)', years=[1997, 2025], unit='Billions of current dollars, annual', nodes=pce)
OUT['gdiTree'] = dict(table='NIPA Table 1.10 Gross Domestic Income by Type of Income', years=[1929, 2025], unit='Billions of current dollars, annual', nodes=gdi)

# headline macro: population, GDP per capita (T70100 has per-capita)
def series_by_code(code, y0, y1, div=1000):
    v = data.get(code, {})
    return [round(v[y] / div, 2) if y in v else None for y in range(y0, y1 + 1)]

# ---------- Industry tree (underlying detail VA, GO, II) ----------
def bea_xlsx(f, sheet):
    ws = openpyxl.load_workbook(f, read_only=True)[sheet]
    rows = list(ws.iter_rows(values_only=True))
    hdr = None; out = []
    for r in rows:
        if r[0] == 'Line':
            hdr = [int(x) for x in r[3:] if x]
            continue
        if hdr and r[0] and str(r[0]).strip().isdigit() and r[1]:
            name = r[1]
            ind = len(name) - len(name.lstrip(' '))
            vals = [num(x) for x in r[3:3 + len(hdr)]]
            out.append(dict(line=int(r[0]), name=name.strip(), indent=ind, vals=dict(zip(hdr, vals))))
    return out

va = bea_xlsx('ugdp/ValueAdded.xlsx', 'UVA205-A')
go = {r['line']: r for r in bea_xlsx('ugdp/GrossOutput.xlsx', 'UGO205-A')}
ii = {r['line']: r for r in bea_xlsx('ugdp/IntermediateInputs.xlsx', 'UII205-A')}
pub = {r['name'] for r in bea_xlsx('gdpind/ValueAdded.xlsx', 'TVA105-A')}
comp_rows = bea_xlsx('gdpind/ValueAdded.xlsx', 'TVA113-A')
# components: industry name followed by 3 component rows
comps = {}
i = 0
while i < len(comp_rows):
    r = comp_rows[i]
    if r['name'] not in ('Compensation of employees', 'Taxes on production and imports less subsidies', 'Gross operating surplus'):
        c = {}
        j = i + 1
        while j < len(comp_rows) and comp_rows[j]['name'] in ('Compensation of employees', 'Taxes on production and imports less subsidies', 'Gross operating surplus'):
            c[comp_rows[j]['name']] = comp_rows[j]['vals']; j += 1
        if c and r['name'] not in comps: comps[r['name']] = c
        i = j
    else:
        i += 1

YRS = list(range(1997, 2026))
def ser(d): return [round(d.get(y) / 1000, 1) if d.get(y) is not None else None for y in YRS]
ind_nodes = []
stack = []
mismatch = 0
for r in va:
    if r['name'].startswith('Addenda') : continue
    if r['line'] > 0 and r['name'].endswith('\\1\\') : continue
    while stack and stack[-1][0] >= r['indent']:
        stack.pop()
    par = stack[-1][1] if stack else None
    nid = 'IND%03d' % r['line']
    g = go.get(r['line']); m = ii.get(r['line'])
    if g and g['name'] != r['name'] and r['line'] != 1: mismatch += 1
    node = dict(id=nid, line=r['line'], name=r['name'], parent=par, va=ser(r['vals']),
                go=ser(g['vals']) if g else None, ii=ser(m['vals']) if m else None,
                level='published summary' if r['name'] in pub else 'underlying detail (BEA: lower quality, not published in main tables)')
    c = comps.get(r['name'])
    if c:
        node['comp'] = ser(c.get('Compensation of employees', {}))
        node['tax'] = ser(c.get('Taxes on production and imports less subsidies', {}))
        node['gos'] = ser(c.get('Gross operating surplus', {}))
    ind_nodes.append(node)
    stack.append((r['indent'], nid))
# stop at addenda (lines >= 98 in summary; in underlying find 'Addenda')
cut = None
for n in ind_nodes:
    if 'Private goods-producing' in n['name']: cut = n['line']; break
if cut: ind_nodes = [n for n in ind_nodes if n['line'] < cut]
ADD=('Private goods-producing','Private services-producing','Information-communications-technology-producing')
ind_nodes=[n for n in ind_nodes if not n['name'].startswith(ADD)]
print('industry nodes', len(ind_nodes), 'go/ii name mismatches', mismatch)
OUT['industryTree'] = dict(table='BEA GDP by Industry, Underlying Detail: UVA205 Value Added, UGO205 Gross Output, UII205 Intermediate Inputs; components from TVA113', published='September 30, 2026', years=[1997, 2025], unit='Billions of current dollars, annual', nodes=ind_nodes)

json.dump(OUT, open('part1.json', 'w'))
print({k: len(v['nodes']) for k, v in OUT.items()})
