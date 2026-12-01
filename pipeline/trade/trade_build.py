import json,math,pandas as pd
df=pd.read_pickle('country.pkl'); cm=json.load(open('ctymap.json'))
MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
LAST_Y,LAST_M=2026,9
Y0=2002
def r3(v): return None if v is None or (isinstance(v,float) and math.isnan(v)) else round(v/1000,3)
def ser(code,flow):
    s=df[df.CTY_CODE==code].set_index('year')
    return [r3(s.loc[str(y),flow+'YR']) if str(y) in s.index else None for y in range(Y0,2026)]
def ytd(code,flow,y):
    s=df[(df.CTY_CODE==code)&(df.year==str(y))]
    if not len(s): return None
    return r3(sum(s.iloc[0][flow+m] for m in MON[:LAST_M]))
P={}
for code,m in cm.items():
    X=ser(code,'E'); M=ser(code,'I')
    if not any(X[-5:]) and not any(M[-5:]): continue
    P[code]={'name':m['name'],'iso3':m['iso3'],'m49':m['m49'],'ct':m['ct'],'x':X,'m':M,'xYtd':[ytd(code,'E',2025),ytd(code,'E',2026)],'mYtd':[ytd(code,'I',2025),ytd(code,'I',2026)]}
G={}
for code in ['0015','0003','0007','0009','0010','0012','0013','0014','0016','0017','0018','0019']:
    s=df[df.CTY_CODE==code]
    if len(s): G[code]={'name':s.iloc[0].CTYNAME,'x':ser(code,'E'),'m':ser(code,'I'),'xYtd':[ytd(code,'E',2025),ytd(code,'E',2026)],'mYtd':[ytd(code,'I',2025),ytd(code,'I',2026)]}
print({k:v['name'] for k,v in G.items()})
# monthly world NSA last 45 months
w=df[df.CTY_CODE=='0015'].set_index('year'); monthly=[]
for y in range(2023,2027):
    for i,mn in enumerate(MON):
        if y==LAST_Y and i>=LAST_M: break
        monthly.append({'ym':f'{y}-{i+1:02d}','x':r3(w.loc[str(y),'E'+mn]),'m':r3(w.loc[str(y),'I'+mn])})
# HS2
hs={x['id']:x['text'] for x in json.load(open('hs.json'))['results'] if len(x['id'])==2}
def ct(y,p,f):
    d=json.load(open(f'ct/{y}_{p}_{f}.json'))['data']
    return {x['cmdCode']:x['primaryValue'] for x in d}
chap=sorted(hs)
H={}
for c in chap:
    H[c]={'name':hs[c].split(' - ',1)[-1],'x':[],'m':[]}
for y in range(2015,2026):
    X=ct(y,0,'X'); M=ct(y,0,'M')
    for c in chap:
        H[c]['x'].append(round(X.get(c,0)/1e9,3) if c in X else None); H[c]['m'].append(round(M.get(c,0)/1e9,3) if c in M else None)
H={c:v for c,v in H.items() if any(v['x']) or any(v['m'])}
top=json.load(open('top30.json')); PH={}
for code in top:
    p=cm[code]['ct']; X=ct(2025,p,'X'); M=ct(2025,p,'M')
    PH[code]={'x':{c:round(v/1e9,3) for c,v in X.items() if v},'m':{c:round(v/1e9,3) for c,v in M.items() if v}}
# validation: comtrade top partners X vs census
val=[]
for code in top:
    cx=sum(PH[code]['x'].values()); sx=P[code]['x'][-1]
    val.append((P[code]['name'],round(cx,1),sx))
print(val[:8])
# world map: Equal Earth
t=json.load(open('world.json')); sc,tr=t['transform']['scale'],t['transform']['translate']
A1,A2,A3,A4=1.340264,-0.081106,0.000893,0.003796; M_=math.sqrt(3)/2
def ee(lon,lat):
    l=math.radians(lon); p=math.radians(lat); th=math.asin(M_*math.sin(p)); t2=th*th; t6=t2**3
    x=l*math.cos(th)/(M_*(A1+3*A2*t2+t6*(7*A3+9*A4*t2))); y=th*(A1+A2*t2+t6*(A3+A4*t2))
    return x,y
arcs=[]
for a in t['arcs']:
    x=y=0;pts=[]
    for dx,dy in a: x+=dx;y+=dy; pts.append((x*sc[0]+tr[0],y*sc[1]+tr[1]))
    arcs.append(pts)
SX=960/ (2*2.7064); 
def proj(lon,lat):
    x,y=ee(lon,lat); return round(480+x*SX,1), round(250-y*SX,1)
def ring(r):
    pts=[]
    for i in r:
        p=arcs[i] if i>=0 else arcs[~i][::-1]
        pts+= p if not pts else p[1:]
    out=[];prev=None
    for lon,lat in pts:
        q=proj(lon,lat)
        if q!=prev: out.append(q); prev=q
    return 'M'+'L'.join(f'{a},{b}' for a,b in out)+'Z'
WP={}
for g in t['objects']['countries']['geometries']:
    if 'arcs' not in g: continue
    polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]
    WP[str(int(g['id'])) if g.get('id') else g['properties']['name']]={'n':g['properties']['name'],'d':''.join(ring(r) for p in polys for r in p)}
m49s={str(v['m49']) for v in P.values()}
print('map matched',sum(1 for k in WP if k in m49s),'of',len(WP), [WP[k]['n'] for k in WP if k not in m49s][:20])
out={'meta':{'latest':'2026-09','sources':[
 {'id':'CENSUS-CTY','org':'U.S. Census Bureau','dataset':'U.S. trade in goods by country (country.xlsx), Census basis: exports (total, f.a.s. value) and general imports (customs value), not seasonally adjusted','url':'https://www.census.gov/foreign-trade/balance/index.html','released':'through September 2026; retrieved 2026-11-30','unit':'millions of dollars, shown in billions'},
 {'id':'COMTRADE','org':'United Nations Statistics Division (UN Comtrade), as reported by the United States','dataset':'U.S. merchandise trade by HS 2-digit chapter (HS 2022 / H6), annual','url':'https://comtradeplus.un.org/','released':'retrieved 2026-11-30','unit':'US dollars, shown in billions; imports at CIF value'},
 {'id':'MAP','org':'Natural Earth via world-atlas v2','dataset':'Countries 1:110m, Equal Earth projection','url':'https://github.com/topojson/world-atlas','unit':'geometry'}],
 'notes':['Goods only: services trade by partner (BEA International Transactions) is not included yet.','Partner totals and history come from Census (exports f.a.s., general imports customs value). Commodity detail comes from UN Comtrade as reported by the US; Comtrade imports are CIF (include freight and insurance), about 2–3% above Census customs value, so commodity totals do not match partner totals exactly.','2026 is January–September only; compare it with January–September 2025, never with full years.','Trade balance = exports − imports of goods (a flow, not a stock).']},
 'years':[Y0,2025],'hsYears':[2015,2025],'groups':G,'partners':P,'monthly':monthly,'hs2':H,'partnerHs':PH,'top':top,'map':WP}
json.dump(out,open('trade_data.json','w'),separators=(',',':'))
import os; print(os.path.getsize('trade_data.json'))
names=sorted({v['name'] for v in P.values()}|{v['name'] for v in G.values()}|{v['name'] for v in H.values()})
json.dump(names,open('trade_names_en.json','w'),ensure_ascii=False)
print(len(names))
