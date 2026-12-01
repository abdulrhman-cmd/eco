import openpyxl, numpy as np, json, re
from nipa import table
YEAR = '2023'
def load(f, s=YEAR): return list(openpyxl.load_workbook(f, read_only=True)[s].iter_rows(values_only=True))
def n(x):
    try: return float(x)
    except: return 0.0

u = load('io/IOUse_After_Redefinitions_PRO_1997-2023_Summary.xlsx')
mk = load('io/IOMake_After_Redefinitions_PRO_1997-2023_Summary.xlsx')
inds = list(u[5][2:73]); ind_names = list(u[6][2:73])
assert inds[-1] == 'GSLE'
ucol = list(u[5])
urow = {r[0]: r for r in u[6:] if r[0] and r[0] != 'IOCode'}
coms = [r[0] for r in u[6:] if r[0] and r[0] != 'IOCode'][:73]
com_names = [urow[c][1] for c in coms]
U = np.array([[n(urow[c][2 + j]) for j in range(71)] for c in coms])
VAk = {k: np.array([n(urow[k][2 + j]) for j in range(71)]) for k in ['V001', 'V002', 'V003']}
mrow = {r[0]: r for r in mk[6:] if r[0]}
mcols = list(mk[5][2:])
V = np.array([[n(mrow[i][2 + mcols.index(c)]) if c in mcols else 0 for c in coms] for i in inds])
g = V.sum(1); q = V.sum(0)
fd_codes = [c for c in ucol[74:] if c]
fd_names = [u[6][ucol.index(c)] for c in fd_codes]
FD = np.array([[n(urow[c][ucol.index(f)]) for f in fd_codes] for c in coms])  # c x f
print(list(zip(fd_codes, fd_names)))
imp = -FD[:, fd_codes.index('F050')]
exp_ = FD[:, fd_codes.index('F040')]
B = U / g
D = V / np.where(q == 0, 1, q)
absorb = q + imp - exp_
m = np.clip(np.where(absorb > 0, imp / np.where(absorb == 0, 1, absorb), 0), 0, 1)
TR = D @ np.linalg.inv(np.eye(73) - B @ D)
trp = load('sup/IxC_TR_1997-2023_Summary.xlsx'); pc = list(trp[5][2:2 + 73])
P = np.array([[n(x) for x in r[2:2 + 73]] for r in trp[7:7 + 71]])
idx = [pc.index(c) for c in coms]
print('validation vs published IxC TR: max abs diff', np.abs(TR - P[:, idx]).max())
Bd = (1 - m)[:, None] * B
TRd = D @ np.linalg.inv(np.eye(73) - Bd @ D)
Aii = D @ Bd
va = (VAk['V001'] + VAk['V002'] + VAk['V003']) / g
comp = VAk['V001'] / g; tax = VAk['V002'] / g; gos = VAk['V003'] / g
mi = (m[:, None] * B).sum(0)
ident = va @ TRd + mi @ TRd
print('identity per $ domestic demand min/max', ident.min(), ident.max())
print('GDP 2023 from VA rows', (VAk['V001'] + VAk['V002'] + VAk['V003']).sum())

# ---- PCE bridge (2023) ----
br = load('PCEBridge_Summary.xlsx', YEAR)
t245 = {ln: (code, label) for (ln, code, label, *_ ) in table('T20405')}
retail = ['441', '445', '452', '4A0']; trans = ['481', '482', '483', '484', '485', '486', '487OS', '493']
pce_col = FD[:, fd_codes.index('F010')]
def shares(lst):
    v = np.array([pce_col[coms.index(c)] for c in lst]); return dict(zip(lst, v / v.sum()))
tr_sh = shares(['481', '482', '483', '484', '486', '487OS', '493'])  # freight-type modes in PCE use (485 passenger excluded)
gm_sh = shares(['452', '4A0'])
cats = {}
for r in br[5:]:
    if not isinstance(r[0], (int, float)): continue
    ln = int(r[0]); cc = str(r[2]).strip(); pv, tc, wh, rt, pu = [n(x) for x in r[4:9]]
    c = cats.setdefault(ln, dict(line=ln, name=str(r[1]).strip(), y={}, pur=0, prod=0, trans=0, whole=0, retail=0))
    c['pur'] += pu; c['prod'] += pv; c['trans'] += tc; c['whole'] += wh; c['retail'] += rt
    if cc in coms: c['y'][cc] = c['y'].get(cc, 0) + pv
    else: print('unmapped commodity', cc)
    c.setdefault('rows', []).append(dict(code=cc, desc=r[3], prod=pv, trans=tc, whole=wh, retail=rt, pur=pu))
def retail_rule(name):
    nl = name.lower()
    if 'motor vehicle' in nl or 'used' in nl: return {'441': 1.0}
    if 'off-premises' in nl or 'food' in nl and 'service' not in nl and 'pet' not in nl: return {'445': 1.0}
    if 'gasoline' in nl or 'fuel' in nl: return {'4A0': 1.0}
    return gm_sh
fd_items = []
for ln, c in sorted(cats.items()):
    if c['pur'] <= 0: continue
    y = np.zeros(73)
    for k, v in c['y'].items(): y[coms.index(k)] += v
    y[coms.index('42')] += c['whole']
    for k, s in retail_rule(c['name']).items(): y[coms.index(k)] += c['retail'] * s
    for k, s in tr_sh.items(): y[coms.index(k)] += c['trans'] * s
    y = y / y.sum()
    code = t245.get(ln, (None, None))[0]
    fd_items.append(dict(kind='pce', id='PCE_%d' % ln, nipaLine=ln, nipaCode=code, name=c['name'], purchasers2023=round(c['pur']), margins=dict(transport=round(c['trans'] / (c['prod']+c['trans']+c['whole']+c['retail']), 4), wholesale=round(c['whole'] / (c['prod']+c['trans']+c['whole']+c['retail']), 4), retail=round(c['retail'] / (c['prod']+c['trans']+c['whole']+c['retail']), 4), producers=round(c['prod'] / (c['prod']+c['trans']+c['whole']+c['retail']), 4)), y={coms[i]: round(float(y[i]), 6) for i in range(73) if abs(y[i]) > 1e-7}))
print('pce bridge categories', len(fd_items), 'retail rule check', [(f['name'], list(retail_rule(f['name']).keys())) for f in fd_items[:6]])
# GDP final demand columns
for f in ['F010', 'F02E', 'F02N', 'F02R', 'F02S', 'F040', 'F06C', 'F06E', 'F06N', 'F06S', 'F10C', 'F10E', 'F10N', 'F10S']:
    if f not in fd_codes: continue
    col = FD[:, fd_codes.index(f)].copy(); col[col < 0] = 0
    if col.sum() <= 0: continue
    fd_items.append(dict(kind='finaldemand', id=f, name=fd_names[fd_codes.index(f)], total2023=round(col.sum()), y={coms[i]: round(float(col[i] / col.sum()), 6) for i in range(73) if col[i] > 0}))
# commodities
for i, c in enumerate(coms):
    if c in ('Used', 'Other'): continue
    fd_items.append(dict(kind='commodity', id='C_' + c, code=c, name=com_names[i], y={c: 1.0}))

# validation of one: compute for each PCE item sum
def run(y):
    yd = (1 - m) * y; x = TRd @ yd
    return float(va @ x + mi @ x + (m * y).sum())
chk = [run(np.array([it['y'].get(c, 0) for c in coms])) for it in fd_items]
print('per-$ accounting check across all items: min', min(chk), 'max', max(chk))

R = lambda a, d=6: np.round(a, d).tolist()
io = dict(year=2023, vintage='BEA annual I-O release, September 2024 (data year 2023, Summary level, 71 industries x 73 commodities, after redefinitions, producers prices)',
          industries=[dict(code=c, name=nm, output=round(float(g[i])), va=round(float(va[i] * g[i])), compShare=round(float(comp[i]), 5), taxShare=round(float(tax[i]), 5), gosShare=round(float(gos[i]), 5), vaShare=round(float(va[i]), 5), importedInputShare=round(float(mi[i]), 5)) for i, (c, nm) in enumerate(zip(inds, ind_names))],
          commodities=[dict(code=c, name=nm, output=round(float(q[i])), imports=round(float(imp[i])), exports=round(float(exp_[i])), importShare=round(float(m[i]), 5)) for i, (c, nm) in enumerate(zip(coms, com_names))],
          TRd=R(TRd), D=R(D), Aii=R(Aii), m=R(m), va=R(va), comp=R(comp), tax=R(tax), gos=R(gos), mi=R(mi),
          U=np.round(U).astype(int).tolist(), fdCodes=fd_codes, fdNames=fd_names, FD=np.round(FD).astype(int).tolist(),
          finalDemandItems=fd_items,
          validation=dict(maxAbsDiffVsPublishedIxCTotalRequirements=float(np.abs(TR - P[:, idx]).max()), perDollarAccountingMin=min(chk), perDollarAccountingMax=max(chk)))
json.dump(io, open('io.json', 'w'))
