import json,os
from fetch import steps
def tab(tid,extra=[]):
    d=steps([["isuri","1"],["product","1"],["TableList",str(tid)]]+extra+[["step","6"]],6)
    s=[x for x in d['Steps'] if x['IsTable']][0]
    p=[p for p in s['Prompts'] if p['UIControl']=='Table'][0]
    return json.loads(json.loads(p['PromtData'])['Table'])
t=tab(1,[["Filter_#1","0"],["Filter_#2","0"]]); json.dump(t,open('raw/ita11.json','w')); print(t['Number_Of_Rows'],t['Number_Of_Columns'])
t=tab(30164,[["Filter_#1","0"]]); json.dump(t,open('raw/ita15.json','w')); print(t['Number_Of_Rows'],t['Number_Of_Columns'])
