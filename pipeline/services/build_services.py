import json,re,glob
from parse import *
bn=lambda v: None if v is None else round(v/1000,3)
def rows(fn):
    t,g,ind,h=grid(fn); nc=int(t['Number_Of_Columns'])
    hdr=[[clean(g[r].get(c,'')) for c in range(1,nc+1)] for r in range(1,h+1)]
    out=[]
    for r in sorted(g)[h:]:
        out.append({'line':clean(g[r].get(1,'')),'name':re.sub(r'\s+\d+$','',clean(g[r].get(2,''))),'d':ind[r],'v':[num(g[r].get(c,'')) for c in range(3,nc+1)]})
    return t,hdr,out
def yrs(hdr): return [int(re.sub(r'\D','',x)) for x in hdr[-1][2:]]
# --- Table 2.1 type tree
t,hdr,R=rows('raw/t21.json'); Y=yrs(hdr); assert Y[0]==1999 and Y[-1]==2025
ix=[i for i,r in enumerate(R) if r['line']=='104'][0]; iy=[i for i,r in enumerate(R) if r['line']=='207'][0]
def tree(part):
    out=[];stack=[]
    for r in part:
        if not r['line'] or r['name'] in ('Unaffiliated','Affiliated') or r['name'].startswith(('U.S. parents','U.S. affiliates')): continue
        out.append(r)
    return out
EX=tree(R[1:ix]); IM=tree(R[ix+1:iy])
assert [ (a['name'],a['d']) for a in EX][:5]
# align by sequence position of (name,depth) ignoring construction differences
types=[];stack=[]
ii=0
IMn={}
# match import rows by path
def paths(L):
    st=[];P=[]
    for r in L:
        while st and st[-1][0]>=r['d']: st.pop()
        st.append((r['d'],r['name'])); P.append('||'.join(n for _,n in st))
    return P
pe,pi=paths(EX),paths(IM); IMmap=dict(zip(pi,IM))
for p,r in zip(pe,EX):
    parent='||'.join(p.split('||')[:-1])
    types.append({'id':'S'+r['line'],'path':p,'name':r['name'],'depth':r['d'],'parent':None,'x':[bn(v) for v in r['v']],'m':[bn(v) for v in IMmap[p]['v']] if p in IMmap else None})
byp={t['path']:t['id'] for t in types}
for t_ in types: 
    pp='||'.join(t_['path'].split('||')[:-1]); t_['parent']=byp.get(pp)
# import-only lines (construction differs)
for p,r in zip(pi,IM):
    if p not in byp:
        pp='||'.join(p.split('||')[:-1])
        types.append({'id':'M'+r['line'],'path':p,'name':r['name'],'depth':r['d'],'parent':byp.get(pp),'x':None,'m':[bn(v) for v in r['v']]})
for t_ in types: del t_['path']
tot={'x':[bn(v) for v in R[0]['v']],'m':[bn(v) for v in R[ix]['v']]}
aff={r['name']+('_x' if i<200 else ''):None for i,r in enumerate([])}
A={}
for r in R[iy:]:
    if r['line'] in ('208','209','210','211','212','213','214','215'): A[r['line']]=[bn(v) for v in r['v']]
# --- Table 3.1 digital
t,hdr,R=rows('raw/t31.json'); Yd=yrs(hdr)
dig=[{'line':r['line'],'name':r['name'],'d':r['d'],'v':[bn(v) for v in r['v']]} for r in R if r['line']]
# --- countries: Table 2.3 per country
lst=json.load(open('raw/t23_list.json'))
C={}
for row in lst[1:]:
    fn=f"raw/t23_{row['RowID']}.json"
    if "TD" not in json.load(open(fn)): continue
    t,hdr,R=rows(fn); Yc=yrs(hdr); assert Yc[0]==1999,fn
    name=clean(row['tabletitle']); lvl=int(row['Levels'])
    i2=[i for i,r in enumerate(R) if r['name']=='Imports of services'][0]
    ex=[r for r in R[1:i2] if r['line'] and r['name'] not in('Unaffiliated','Affiliated') and not r['name'].startswith(('U.S. parents','U.S. affiliates'))]
    im=[r for r in R[i2+1:] if r['line'] and r['name'] not in('Unaffiliated','Affiliated') and not r['name'].startswith(('U.S. parents','U.S. affiliates')) and not r['name'].startswith('Balance')]
    pe,pi=paths(ex),paths(im)
    imp=dict(zip(pi,im))
    c={'name':name,'level':lvl,'x':[bn(v) for v in R[0]['v']],'m':[bn(v) for v in R[i2]['v']],'types':{},'t25':{}}
    for p,r in zip(pe,ex):
        if p not in byp: continue
        tid=byp[p]
        mm=imp.get(p)
        if r['d']==1: c['types'][tid]={'x':[bn(v) for v in r['v']],'m':[bn(v) for v in mm['v']] if mm else None}
        elif r['d']<=3: c['t25'][tid]=[bn(r['v'][-1]), bn(mm['v'][-1]) if mm else None]
    C[name]=c
# ICT/DD by country 2006-2025
dd={}
for f,k in (('t33_x_ict','ictX'),('t33_m_ict','ictM'),('t33_x_dd','ddX'),('t33_m_dd','ddM')):
    t,hdr,R=rows(f'raw/{f}.json'); Yi=yrs(hdr)
    for r in R:
        if r['line'] and r['name'] in C: C[r['name']].setdefault('dig',{})[k]=[bn(v) for v in r['v']]
    dd['years']=[Yi[0],Yi[-1]]
# expanded geography 2018-2025
E={}
for f,k in (('t24_x','x'),('t24_m','m')):
    t,hdr,R=rows(f'raw/{f}.json'); Ye=yrs(hdr)
    for r in R:
        if r['line']: E.setdefault(r['name'],{'d':r['d']})[k]=[bn(v) for v in r['v']]
# ITA 1.1 goods & services
t,hdr,R=rows('raw/ita11.json'); Ya=yrs(hdr)
L={r['line']:[bn(v) for v in r['v']] for r in R if r['line']}
gs={'years':[Ya[0],Ya[-1]],'goodsX':L['3'],'servX':L['4'],'goodsM':L['11'],'servM':L['12']}
# ITA 1.5 by country goods vs services (1999-2025)
t,g,ind,h=grid('raw/ita15.json'); nc=int(t['Number_Of_Columns'])
cols={}
for c in range(3,nc+1):
    cols.setdefault(clean(g[1][c]),[]).append((int(re.sub(r'\D','',clean(g[2][c]))),c))
want={'1':'x','2':'gx','12':'sx','25':'m','26':'gm','35':'sm'}
GS={}
for r in sorted(g)[h:]:
    ln=clean(g[r].get(1,''))
    if ln in want:
        for cname,cl in cols.items():
            cl=sorted(cl); GS.setdefault(cname,{'years':[cl[0][0],cl[-1][0]]})[want[ln]]=[bn(num(g[r].get(c,''))) for y,c in cl]
out={'meta':{'years':[1999,2025],'release':'BEA International Services, released July 7, 2026 (annual statistics through 2025); ITA Tables 1.1 and 1.5 released September 24, 2026','sources':[
 {'id':'BEA-IS-2.1','org':'BEA','dataset':'International Services Table 2.1, U.S. Trade in Services, by Type of Service','url':'https://apps.bea.gov/iTable/?reqid=62&step=9&isuri=1&product=4','released':'2026-07-07','unit':'millions of dollars, shown in billions'},
 {'id':'BEA-IS-2.3','org':'BEA','dataset':'International Services Table 2.3, by Country or Affiliation and by Type of Service (90 countries and areas)','url':'https://apps.bea.gov/iTable/?reqid=62&step=9&isuri=1&product=4','released':'2026-07-07','unit':'millions of dollars, shown in billions'},
 {'id':'BEA-IS-2.4','org':'BEA','dataset':'International Services Table 2.4, Expanded Geographic Detail (237 countries and areas, 2018–2025)','url':'https://apps.bea.gov/iTable/?reqid=62&step=9&isuri=1&product=4','released':'2026-07-07','unit':'millions of dollars, shown in billions'},
 {'id':'BEA-IS-3.1','org':'BEA','dataset':'International Services Tables 3.1 and 3.3, ICT Services and Digitally Deliverable Services','url':'https://apps.bea.gov/iTable/?reqid=62&step=9&isuri=1&product=4','released':'2026-07-07','unit':'millions of dollars, shown in billions'},
 {'id':'BEA-ITA-1.1','org':'BEA','dataset':'International Transactions Table 1.1 and 1.5 (goods and services, balance of payments basis)','url':'https://apps.bea.gov/iTable/?reqid=62&step=9&isuri=1&product=1','released':'2026-09-24','unit':'millions of dollars, shown in billions'}],
 'notes':['Cross-border trade only: services traded between U.S. residents and foreign residents. Services supplied through foreign affiliates of U.S. multinationals (and U.S. affiliates of foreign multinationals) are a separate measure (BEA Tables 4–5) and are not included.','"Affiliated" trade is still cross-border trade, between parents and affiliates in different countries; it is not the same as affiliate sales abroad.','Goods here are on a balance-of-payments (BOP) basis, which adjusts Census goods data for coverage and timing, so goods totals differ slightly from the Census figures in the Trade section.','(D) suppressed to avoid disclosing individual companies and n.a. not available are shown as "not published". Country detail does not sum to totals because some values are suppressed.','Digitally deliverable services are services that can be delivered over computer networks; BEA measures their potential to be delivered digitally, not how each transaction was actually delivered.']},
 'total':tot,'affiliation':A,'types':types,'digital':{'years':[Yd[0],Yd[-1]],'lines':dig},'countries':C,'digYears':dd['years'],'expanded':{'years':[2018,2025],'areas':E},'gs':gs,'gsByArea':GS}
json.dump(out,open('services_data.json','w'),separators=(',',':'))
import os;print(os.path.getsize('services_data.json'),len(types),len(C),len(E),len(GS))
print(tot['x'][-1],tot['m'][-1],gs['goodsX'][-1],gs['goodsM'][-1],gs['servX'][-1],gs['servM'][-1])
