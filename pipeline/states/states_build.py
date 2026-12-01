import csv, json, re
Y0,Y1=1997,2025
def rows(f):
    r=csv.reader(open(f,encoding='latin1')); h=next(r)
    return h,[x for x in r if len(x)>8]
def val(s):
    s=s.strip()
    try: return float(s)
    except: return None
fips=lambda x:x[0].strip(' "')
ABBR={'01':'AL','02':'AK','04':'AZ','05':'AR','06':'CA','08':'CO','09':'CT','10':'DE','11':'DC','12':'FL','13':'GA','15':'HI','16':'ID','17':'IL','18':'IN','19':'IA','20':'KS','21':'KY','22':'LA','23':'ME','24':'MD','25':'MA','26':'MI','27':'MN','28':'MS','29':'MO','30':'MT','31':'NE','32':'NV','33':'NH','34':'NJ','35':'NM','36':'NY','37':'NC','38':'ND','39':'OH','40':'OK','41':'OR','42':'PA','44':'RI','45':'SC','46':'SD','47':'TN','48':'TX','49':'UT','50':'VT','51':'VA','53':'WA','54':'WV','55':'WI','56':'WY'}
REG={'1':'New England','2':'Mideast','3':'Great Lakes','4':'Plains','5':'Southeast','6':'Southwest','7':'Rocky Mountain','8':'Far West'}
S={}
def st(f):
    k=f[:2] if f!='00000' else 'US'
    if f!='00000' and k not in ABBR: return None
    if f[2:]!='000': return None
    return k
def series(h,x,y0,y1):
    i0=h.index(str(y0)); return [ (None if v is None else round(v/1000,3)) for v in (val(c) for c in x[i0:i0+(y1-y0+1)])]
# GDP by industry
h,R=rows('SAGDP2__ALL_AREAS_1997_2025.csv')
lines={}
for x in R:
    k=st(fips(x)); 
    if not k: continue
    s=S.setdefault(k,{'fips':fips(x),'name':x[1].replace(' *','').strip(),'region':REG.get(x[2].strip())})
    lc=int(x[4]); 
    if lc>86: continue
    d=x[6]; depth=len(d)-len(d.lstrip(' '))
    lines.setdefault(lc,{'line':lc,'name':d.strip(),'naics':x[5].strip(),'depth':depth})
    vals=series(h,x,Y0,Y1)
    if lc==1: s['gdp']=vals
    if depth<=2: s.setdefault('sec',{})[lc]=vals
    s.setdefault('ind',{})[lc]=vals[-1]
h,R=rows('SAGDP9__ALL_AREAS_1997_2025.csv')
for x in R:
    k=st(fips(x))
    if k and x[4].strip()=='1': S[k]['real']=series(h,x,Y0,Y1)
h,R=rows('SAGDP1__ALL_AREAS_1997_2025.csv')
for x in R:
    k=st(fips(x))
    if k and x[4].strip() in('4','5','6'): S[k].setdefault('inc',{})[{'4':'comp','5':'gos','6':'topi'}[x[4].strip()]]=series(h,x,Y0,Y1)
h,R=rows('SAINC1__ALL_AREAS_1929_2025.csv')
for x in R:
    k=st(fips(x))
    if not k: continue
    lc=x[4].strip(); v=[val(c) for c in x[h.index('1929'):h.index('2025')+1]]
    if lc=='1': S[k]['pi']=[None if a is None else round(a/1000,3) for a in v]
    if lc=='2': S[k]['pop']=[None if a is None else int(a) for a in v]
    if lc=='3': S[k]['pcpi']=[None if a is None else int(a) for a in v]
h,R=rows('SAINC4__ALL_AREAS_1929_2025.csv')
for x in R:
    k=st(fips(x))
    if k and x[4].strip() in ('7010','7020','7040'):
        v=[val(c) for c in x[h.index('1997'):h.index('2025')+1]]
        S[k].setdefault('jobs',{})[{'7010':'total','7020':'wage','7040':'prop'}[x[4].strip()]]=[None if a is None else int(a) for a in v]
# QCEW
NA={}
for k in S:
    a='US000' if k=='US' else k+'000'
    q={'sectors':[]}
    for r in csv.DictReader(open(f'qcew/{a}.csv')):
        if r['own_code']=='0' and r['industry_code']=='10':
            q['emp']=int(r['annual_avg_emplvl']); q['pay']=int(r['avg_annual_pay']); q['empChg']=float(r['oty_annual_avg_emplvl_pct_chg'])
        lvl = '14' if k=='US' else '54'
        if r['own_code']=='5' and r['agglvl_code']==lvl and r['industry_code'][:1].isdigit() and len(r['industry_code'].split('-')[0])==2:
            sup=r['disclosure_code']=='N'
            q['sectors'].append({'naics':r['industry_code'],'emp':None if sup else int(r['annual_avg_emplvl']),'pay':None if sup else int(r['avg_annual_pay']),'lq':None if sup or k=='US' else float(r['lq_annual_avg_emplvl']),'chg':None if sup else float(r['oty_annual_avg_emplvl_pct_chg'])})
    S[k]['qcew']=q
print({k:len(S[k]['qcew']['sectors']) for k in list(S)[:5]}, S['US']['qcew'].get('emp'))
# map
t=json.load(open('states-albers-10m.json'))
sc,tr=t['transform']['scale'],t['transform']['translate']
arcs=[]
for a in t['arcs']:
    x=y=0;pts=[]
    for dx,dy in a: x+=dx;y+=dy; pts.append((round(x*sc[0]+tr[0],1),round(y*sc[1]+tr[1],1)))
    arcs.append(pts)
def ring(r):
    pts=[]
    for i in r:
        p=arcs[i] if i>=0 else arcs[~i][::-1]
        pts+= p if not pts else p[1:]
    return 'M'+'L'.join(f'{a},{b}' for a,b in pts)+'Z'
for g in t['objects']['states']['geometries']:
    k=g['id']
    if k not in S: continue
    polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]
    S[k]['path']=''.join(ring(r) for p in polys for r in p)
    S[k]['abbr']=ABBR[k]
# label point: centroid of largest ring bbox
    best=max((r for p in polys for r in p),key=lambda r:len(r))
missing=[k for k in S if k!='US' and 'path' not in S[k]]; print('nopath',missing)
for k in S: S[k]['sec']={str(a):b for a,b in S[k]['sec'].items()}; S[k]['ind']={str(a):b for a,b in S[k]['ind'].items()}
out={'meta':{'years':[Y0,Y1],'incomeYears':[1929,2025],'sources':[
 {'id':'SAGDP','org':'BEA','dataset':'GDP by State (SAGDP1, SAGDP2, SAGDP9)','url':'https://apps.bea.gov/regional/downloadzip.htm','released':'2026-09 (files dated 2026-09-11)','unit':'millions of current dollars (SAGDP2), millions of chained 2017 dollars (SAGDP9); shown in billions'},
 {'id':'SAINC','org':'BEA','dataset':'State personal income (SAINC1) and employment (SAINC4 lines 7010-7040)','url':'https://apps.bea.gov/regional/downloadzip.htm','released':'2026-08 (files dated 2026-08-28)','unit':'personal income millions of dollars (shown billions); population persons; per capita dollars; jobs count of full- and part-time jobs'},
 {'id':'QCEW','org':'BLS','dataset':'Quarterly Census of Employment and Wages, 2025 annual averages','url':'https://www.bls.gov/cew/','released':'retrieved 2026-11-30','unit':'covered jobs (annual average), average annual pay in dollars; private ownership by NAICS sector; location quotient vs US'},
 {'id':'MAP','org':'U.S. Census Bureau via us-atlas v3','dataset':'Cartographic boundary file (1:10m), Albers USA projection','url':'https://github.com/topojson/us-atlas','unit':'geometry'}],
 'notes':['BEA discontinued state employment by industry (SAEMP25) in Sept 2024; industry jobs come from BLS QCEW (covered employment, excludes most self-employed), so QCEW totals differ from BEA job counts.','State GDP is by place of production; personal income is by place of residence. They are not comparable to each other directly.','Sum of state GDP differs from national GDP because of overseas federal activity and statistical differences.']},
 'lines':[lines[k] for k in sorted(lines)],'states':S}
json.dump(out,open('states_data.json','w'),separators=(',',':'))
import os;print(os.path.getsize('states_data.json'))
