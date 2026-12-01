import json,sys,urllib.request
def steps(data,step):
    body=json.dumps({"appid":62,"steps":[step],"data":data}).encode()
    r=urllib.request.Request("https://apps.bea.gov/iTable/core/data/app/GetSteps",data=body,headers={"Content-Type":"application/json","User-Agent":"Mozilla/5.0"})
    return json.loads(urllib.request.urlopen(r,timeout=120).read())
def table(tid,extra=[]):
    d=steps([["isuri","1"],["product","4"],["TableList",str(tid)]]+extra+[["step","6"]],6)
    s=[x for x in d['Steps'] if x['IsTable']]
    if not s: return None,d
    p=[p for p in s[0]['Prompts'] if p['UIControl']=='Table'][0]
    t=json.loads(json.loads(p['PromtData'])['Table'])
    return t,s[0]
if __name__=='__main__':
    tid=sys.argv[1]; t,s=table(tid)
    json.dump(t,open(f't_{tid}.json','w')); print(t['Title'],t['Number_Of_Rows'],t['Number_Of_Columns'],t['Description'])
    for f in s['Prompts'][1:]: print(f['Name'],f['PromtData'][:400])
