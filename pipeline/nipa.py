import csv,collections,json
reg={}
for r in csv.DictReader(open('SeriesRegister.txt',encoding='utf-8-sig')):
    r['%SeriesCode']=r.get('%SeriesCode') or r.get('\ufeff%SeriesCode')
    reg[r['%SeriesCode']]=r
data=collections.defaultdict(dict)
for r in csv.reader(open('NipaDataA.txt',encoding='utf-8-sig')):
    if r[0].startswith('%'): continue
    try: data[r[0]][int(r[1])]=float(r[2].replace(',',''))
    except: pass
def table(tid):
    out=[]
    for code,r in reg.items():
        for tl in r['TableId:LineNo'].split('|'):
            if ':' in tl:
                t,l=tl.split(':')
                if t==tid: out.append((int(l),code,r['SeriesLabel'],r['MetricName'],r['DefaultScale'],r['SeriesCodeParents']))
    return sorted(out)
