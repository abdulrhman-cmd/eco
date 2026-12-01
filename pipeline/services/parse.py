import json,re
def num(v):
    v=v.replace(',','').replace('\xa0','').strip()
    if v in ('','n.a.','(D)','(*)','---','.....','…'): return None
    try: return float(v)
    except: return None
def grid(fn):
    t=json.load(open(fn)); g={}; ind={}
    for c in t['TD']:
        r,cl=int(c['Row_ID']),int(c['Column_ID']); g.setdefault(r,{})[cl]=c['Cell_Value']
        if cl==2: ind[r]=int(c.get('Indentation_Level') or 0)
    hdr=int(t['Number_Of_Header_Rows'])
    return t,g,ind,hdr
def clean(s): return re.sub(r'<[^>]+>','',s).replace('\xa0',' ').strip()
