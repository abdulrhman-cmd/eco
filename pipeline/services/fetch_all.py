import json,os,time
from fetch import table, steps
def save(name,tid,extra):
    fn=f'raw/{name}.json'
    if os.path.exists(fn): return
    for a in range(3):
        try:
            t,s=table(tid,extra); json.dump(t,open(fn,'w')); return
        except Exception as e: print('err',name,e); time.sleep(5)
os.makedirs('raw',exist_ok=True)
A=[["Filter_#1","0"]]
save('t21',245,A)
for k,n in (('0','x'),('1','m')): save(f't24_{n}',30700,A+[["Filter_#2",k]])
save('t31',357,A)
for k,n in (('0','x'),('1','m')):
    for st,sn in (('1','ict'),('2','dd')): save(f't33_{n}_{sn}',359,A+[["Filter_#2",k],["Filter_#3",st]])
d=steps([["isuri","1"],["product","4"],["TableList","30583"],["step","10"]],10)
rows=json.loads([x for x in d['Steps'] if x['Number']==10][0]['Prompts'][0]['PromtData'])['row']
json.dump(rows,open('raw/t23_list.json','w'))
for r in rows[1:]:
    save(f"t23_{r['RowID']}",r['RowID'],A); time.sleep(0.3)
print('done',len(os.listdir('raw')))
