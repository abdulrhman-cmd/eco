import openpyxl, numpy as np, json
YEAR = '2023'
def load(f, sheet=YEAR):
    ws = openpyxl.load_workbook(f, read_only=True)[sheet]
    return list(ws.iter_rows(values_only=True))
def n(x):
    if x is None or x == '...' or x == '---': return 0.0
    try: return float(x)
    except: return 0.0

use = load('sup/Use_Tables_Supply-Use_Framework_1997-2023_Summary.xlsx')
sup = load('sup/Supply_Tables_1997-2023_Summary.xlsx')
trp = load('sup/IxC_TR_1997-2023_Summary.xlsx')

ucols = list(use[5]); srows = sup; scols = list(sup[5])
ind_codes = ucols[2:2 + 71]
assert ind_codes[-1] == 'GSLE', ind_codes[-1]
ind_names = list(use[6][2:2 + 71])
urows = {r[0]: r for r in use[7:] if r[0]}
com_codes = [r[0] for r in use[7:] if r[0]][:73]
assert com_codes[-1] == 'Other', com_codes[-5:]
com_names = [urows[c][1] for c in com_codes]
ci = {c: i for i, c in enumerate(ucols)}
U = np.array([[n(urows[c][2 + j]) for j in range(71)] for c in com_codes])  # c x i
g = np.array([n(urows['T018'][2 + j]) for j in range(71)])
VA = {k: np.array([n(urows[k][2 + j]) for j in range(71)]) for k in ['V001', 'T00OTOP', 'T00OSUB', 'V003', 'VABAS', 'T005']}
# final uses
fd_codes = ucols[2 + 71 + 1:-1]
FD = {c: np.array([n(urows[k][ci[c]]) for k in com_codes]) for c in fd_codes}
srow = {r[0]: r for r in sup[7:] if r[0]}
sci = {c: i for i, c in enumerate(scols)}
S = np.array([[n(srow[c][2 + j]) for j in range(71)] for c in com_codes])  # c x i (domestic make, transposed)
q = np.array([n(srow[c][sci['T007']]) for c in com_codes])
imp = np.array([n(srow[c][sci['MCIF']]) + n(srow[c][sci['MADJ']]) for c in com_codes])
supply_basic = np.array([n(srow[c][sci['T013']]) for c in com_codes])
margins = np.array([n(srow[c][sci['T014']]) for c in com_codes])
supply_pur = np.array([n(srow[c][sci['T016']]) for c in com_codes])
taxes = np.array([n(srow[c][sci['T015']]) for c in com_codes])  # tax less subsidies on products (incl duties?)
duties = np.array([n(srow[c][sci['MDTY']]) for c in com_codes])
print('GDP check: VA basic sum', VA['VABAS'].sum(), 'product taxes', taxes.sum() + duties.sum())

with np.errstate(divide='ignore', invalid='ignore'):
    B = np.nan_to_num(U / g)                       # commodity inputs per $ industry output
    D = np.nan_to_num(S.T / q)                     # i x c: industry share of commodity output
    m = np.nan_to_num(imp / supply_basic)          # import share of commodity supply (basic prices)
m = np.clip(m, 0, 1)
I71 = np.eye(71)
TR = D @ np.linalg.inv(I71[:73, :73] if False else np.eye(73) - B @ D)  # i x c total (imports treated as domestic)
# compare with published
pub = trp[7:7 + 71]
P = np.array([[n(x) for x in r[2:2 + 73]] for r in pub])
pc = list(trp[5][2:2 + 73])
print('published TR cols', len(pc), pc[-3:])
# align columns
idx = [com_codes.index(c) for c in pc if c in com_codes]
diff = np.abs(TR[:, idx] - P[:, :len(idx)])
print('TR vs published: max abs diff', diff.max(), 'mean', diff.mean(), 'col-sum mean pub', P.sum(0).mean(), 'mine', TR[:, idx].sum(0).mean())

Bd = (1 - m)[:, None] * B
TRd = D @ np.linalg.inv(np.eye(73) - Bd @ D)
Aii = D @ Bd   # industry x industry domestic direct requirements (i supplies j per $ of j output)
va_r = np.nan_to_num(VA['VABAS'] / g); comp_r = np.nan_to_num(VA['V001'] / g)
tax_r = np.nan_to_num((VA['T00OTOP'] + VA['T00OSUB']) / g); gos_r = np.nan_to_num(VA['V003'] / g)
mi_r = np.nan_to_num((m[:, None] * B).sum(0))  # imported intermediates per $ output of industry
# identity check for each commodity: $1 of domestic commodity demand (basic) -> VA + imported inputs = 1
x = TRd  # columns
tot = va_r @ x + mi_r @ x
print('identity (VA + imported inputs per $1 domestic basic demand): min', tot.min(), 'max', tot.max())
json.dump(dict(year=int(YEAR), ind_codes=ind_codes, ind_names=ind_names, com_codes=com_codes, com_names=com_names,
               TRd=np.round(TRd, 6).tolist(), D=np.round(D, 6).tolist(), Aii=np.round(Aii, 6).tolist(),
               m=np.round(m, 6).tolist(), va=np.round(va_r, 6).tolist(), comp=np.round(comp_r, 6).tolist(), tax=np.round(tax_r, 6).tolist(),
               gos=np.round(gos_r, 6).tolist(), mi=np.round(mi_r, 6).tolist(), g=g.tolist(), q=q.tolist(), imp=imp.tolist(),
               taxes=(taxes).tolist(), duties=duties.tolist(), margins=margins.tolist(), supply_pur=supply_pur.tolist(), supply_basic=supply_basic.tolist(),
               U=U.tolist(), fd_codes=fd_codes, FD={k: v.tolist() for k, v in FD.items()}, VAcomp={k: v.tolist() for k, v in VA.items()}),
          open('io_raw.json', 'w'))
