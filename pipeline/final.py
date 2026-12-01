import json,csv
def rd(id):
    return [(r[0],float(r[1])) for r in list(csv.reader(open(f'fred/{id}.csv')))[1:] if r[1] not in ('','.')]
cpid=dict(rd('CPIAUCSL'))
yoy=round((cpid['2026-09-01']/cpid['2025-09-01']-1)*100,2)
pay=dict(rd('PAYEMS'))
H=[]
def h(key,label,value,unit,period,src,url,series,note=''):
    H.append(dict(key=key,label=label,value=value,unit=unit,period=period,source=src,url=url,series=series,note=note))
gq=rd('GDP')[-1]; rq=rd('GDPC1')[-1]; gr=rd('A191RL1Q225SBEA')[-1]
h('gdp_q','Nominal GDP, latest quarter',gq[1],'Billions of dollars, seasonally adjusted annual rate','2026 Q3','BEA via FRED','https://fred.stlouisfed.org/series/GDP','GDP','Annualized rate, not a quarterly dollar total')
h('gdpr_q','Real GDP, latest quarter',rq[1],'Billions of chained 2017 dollars, SAAR','2026 Q3','BEA via FRED','https://fred.stlouisfed.org/series/GDPC1','GDPC1')
h('growth_q','Real GDP growth, latest quarter',gr[1],'Percent change from preceding quarter, annualized','2026 Q3','BEA via FRED','https://fred.stlouisfed.org/series/A191RL1Q225SBEA','A191RL1Q225SBEA')
h('growth_a','Real GDP growth, 2025',rd('A191RL1A225NBEA')[-1][1],'Percent change from preceding year','Calendar 2025','BEA via FRED','https://fred.stlouisfed.org/series/A191RL1A225NBEA','A191RL1A225NBEA')
h('gdppc','GDP per capita, 2025',rd('A939RC0A052NBEA')[-1][1],'Current dollars','Calendar 2025','BEA via FRED','https://fred.stlouisfed.org/series/A939RC0A052NBEA','A939RC0A052NBEA')
h('pop','Population (NIPA midperiod), 2025',rd('B230RC0A052NBEA')[-1][1],'Thousands of persons','Calendar 2025','BEA via FRED','https://fred.stlouisfed.org/series/B230RC0A052NBEA','B230RC0A052NBEA')
h('cpi_yoy','CPI inflation, 12 months to Sep 2026',yoy,'Percent, Sep 2026 vs Sep 2025 (CPI-U, SA)','September 2026','BLS via FRED','https://fred.stlouisfed.org/series/CPIAUCSL','CPIAUCSL','October 2025 CPI was never published, so an October-to-October change cannot be computed')
h('payems','Nonfarm payroll employment',pay['2026-10-01'],'Thousands of jobs, SA','October 2026','BLS via FRED','https://fred.stlouisfed.org/series/PAYEMS','PAYEMS')
h('unrate','Unemployment rate',rd('UNRATE')[-1][1],'Percent, SA','October 2026','BLS via FRED','https://fred.stlouisfed.org/series/UNRATE','UNRATE')
h('fy_rev','Federal receipts, FY2026',round(rd('FYFR')[-1][1]/1000,1),'Billions of dollars','Federal fiscal year Oct 2025 to Sep 2026','U.S. Treasury / OMB via FRED','https://fred.stlouisfed.org/series/FYFR','FYFR','Fiscal year, not calendar year')
h('fy_out','Federal outlays, FY2026',round(rd('FYONET')[-1][1]/1000,1),'Billions of dollars','Federal fiscal year Oct 2025 to Sep 2026','U.S. Treasury / OMB via FRED','https://fred.stlouisfed.org/series/FYONET','FYONET','Fiscal year. Includes transfers and interest, which are not part of GDP')
h('fy_def','Federal surplus or deficit, FY2026',round(rd('FYFSD')[-1][1]/1000,1),'Billions of dollars (negative = deficit)','Federal fiscal year Oct 2025 to Sep 2026','U.S. Treasury / OMB via FRED','https://fred.stlouisfed.org/series/FYFSD','FYFSD','Fiscal year')
h('debt','Total public debt outstanding',round(rd('GFDEBTN')[-1][1]/1000,1),'Billions of dollars (a stock, not an annual flow)','End of 2026 Q2','U.S. Treasury Fiscal Service via FRED','https://fred.stlouisfed.org/series/GFDEBTN','GFDEBTN','Debt is a stock; it is not comparable to annual output')
qg=[(d,v) for d,v in rd('GDP') if d>='2015']; qr=dict(rd('GDPC1'))
p1=json.load(open('part1.json')); io=json.load(open('io.json'))
names={i['name'].strip().lower():i['code'] for i in io['industries']}
alias={'national defense':'GFGD','nondefense':'GFGN'}
for n in p1['industryTree']['nodes']:
    k=n['name'].strip().lower(); c=names.get(k) or alias.get(k)
    if c: n['ioCode']=c
byid={n['id']:n for n in p1['industryTree']['nodes']}
for n in p1['industryTree']['nodes']:
    pn=byid.get(n['parent'],{}).get('name','')
    if n['name']=='Government enterprises': n['ioCode']='GFE' if pn=='Federal' else 'GSLE'
    if n['name']=='General government' and pn=='State and local': n['ioCode']='GSLG'
got={n.get('ioCode') for n in p1['industryTree']['nodes']}
print('missing',[ (i['code'],i['name']) for i in io['industries'] if i['code'] not in got])
reg=[
 dict(id='nipa',org='U.S. Bureau of Economic Analysis',dataset='National Income and Product Accounts, annual flat file (NipaDataA.txt, SeriesRegister.txt)',url='https://apps.bea.gov/national/Release/TXT/NipaDataA.txt',tables='T10105, T10106, U20405, U20406, T11000',unit='Millions of dollars (shown as billions)',frequency='Annual',scope='United States',classification='NIPA expenditure and income categories',observations='1929-2025 (GDP, GDI); 1997-2025 (PCE detail)',vintage='2026 annual update (published Sept 2026)',retrieved='2026-11-30'),
 dict(id='gdpind',org='U.S. Bureau of Economic Analysis',dataset='GDP by Industry and Underlying Detail (GdpByInd.zip, UGdpByInd.zip)',url='https://apps.bea.gov/industry/Release/ZIP/UGdpByInd.zip',tables='UVA205, UGO205, UII205, TVA105, TVA113',unit='Millions of dollars',frequency='Annual',scope='United States',classification='BEA industry codes (2017 NAICS-based)',observations='1997-2025',vintage='Published September 30, 2026',retrieved='2026-11-30',note='Lines not in TVA105 are BEA underlying detail, which BEA flags as lower quality'),
 dict(id='io',org='U.S. Bureau of Economic Analysis',dataset='Annual Input-Output Accounts, Summary level (AllTablesIO.zip, AllTablesSUP.zip)',url='https://apps.bea.gov/industry/iTables%20Static%20Files/AllTablesIO.zip',tables='Use and Make tables after redefinitions (producers prices); Industry-by-Commodity Total Requirements (validation)',unit='Millions of dollars; coefficients per dollar',frequency='Annual',scope='United States',classification='71 BEA summary industries, 73 commodities',observations='2023 (latest year in downloaded release)',vintage='BEA files dated Aug-Sep 2024',retrieved='2026-11-30'),
 dict(id='pcebridge',org='U.S. Bureau of Economic Analysis',dataset='PCE Bridge Table, Summary',url='https://apps.bea.gov/industry/release/xlsx/PCEBridge_Summary.xlsx',tables='Sheet 2023',unit='Millions of dollars',frequency='Annual',scope='United States',classification='NIPA Table 2.4.5 lines to I-O commodities, producers value plus transport, wholesale and retail margins',observations='2023 used (1997-2025 available)',vintage='current release',retrieved='2026-11-30'),
 dict(id='fred',org='Federal Reserve Bank of St. Louis (FRED), republishing BEA, BLS, Treasury',dataset='FRED series',url='https://fred.stlouisfed.org/',tables=', '.join(x['series'] for x in H),unit='see each figure',frequency='Quarterly, monthly, fiscal-year',scope='United States',classification='various',observations='through Oct 2026',vintage='as of 2026-11-30',retrieved='2026-11-30'),
]
out=dict(meta=dict(title='American Economy Explorer',retrieved='2026-11-30',sources=reg),headlines=H,quarterlyGDP=dict(unit='Billions of dollars, SAAR (nominal) and billions of chained 2017 dollars (real)',rows=[[d,v,qr.get(d)] for d,v in qg]),**p1,io=io)
json.dump(out,open('economy_data.json','w'),separators=(',',':'))
