import json,time,urllib.request,os,pandas as pd
os.makedirs('ct',exist_ok=True)
def get(period,partner,flow):
    fn=f'ct/{period}_{partner}_{flow}.json'
    if os.path.exists(fn) and os.path.getsize(fn)>200: return
    url=f'https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=842&period={period}&partnerCode={partner}&cmdCode=AG2&flowCode={flow}'
    for a in range(4):
        try:
            d=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
            j=json.loads(d)
            if j.get('data') is not None: open(fn,'wb').write(d); return
        except Exception as e: print('err',fn,e)
        time.sleep(15+a*15)
    print('FAIL',fn)
for y in range(2015,2026):
    for f in 'XM': get(y,0,f); time.sleep(4)
df=pd.read_pickle('country.pkl'); m=json.load(open('ctymap.json'))
c=df[(df.year=='2025')&(df.CTY_CODE.isin(m.keys()))].copy(); c['tot']=c.IYR+c.EYR
top=c.sort_values('tot',ascending=False).CTY_CODE.head(30)
json.dump(list(top),open('top30.json','w'))
for code in top:
    for f in 'XM': get(2025,m[code]['ct'],f); time.sleep(4)
print('done')
