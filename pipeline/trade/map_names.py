import json,pandas as pd
p=json.load(open('partners.json'))['results']
byname={x['PartnerDesc'].strip().lower():x for x in p}
byiso={x.get('PartnerCodeIsoAlpha3'):x for x in p}
FIX={'St Pierre and Miquelon':'SPM','Turks and Caicos Islands':'TCA','Cayman Islands':'CYM','Dominican Republic':'DOM','British Virgin Islands':'VGB','St Kitts and Nevis':'KNA','St Lucia':'LCA','St Vincent and the Grenadines':'VCT','Sint Maarten':'SXM','Curacao':'CUW','Guadeloupe':'GLP','Martinique':'MTQ','French Guiana':'GUF','Bolivia':'BOL','Falkland Islands(Islas Malvin':'FLK','Svalbard, Jan Mayen Island':'SJM','Faroe Islands':'FRO','Monaco':'MCO','Czech Republic':'CZE','Liechtenstein':'LIE','Russia':'RUS','Moldova':'MDA','Vatican City':'VAT','Bosnia and Herzegovina':'BIH','Macedonia':'MKD','Turkey':'TUR','Gaza Strip admin. by Israel':'PSE','West Bank admin. by Israel':'PSE','Republic of Yemen':'YEM','Burma':'MMR','Vietnam':'VNM','Laos':'LAO','East Timor':'TLS','Brunei':'BRN','Macau':'MAC','Korea, North':'PRK','Korea, South':'KOR','Hong Kong':'HKG','Taiwan':'S19','Cocos (Keeling) Islands':'CCK','Christmas Island':'CXR','Cook Islands':'COK','Solomon Islands':'SLB','Pitcairn Islands':'PCN','Wallis and Futuna':'WLF','Marshall Islands':'MHL','Micronesia':'FSM',"Cote d'Ivoire":'CIV','Central African Republic':'CAF','St Helena':'SHN','Democratic Republic of Congo':'COD','British Indian Ocean Terr.':'IOT','Tanzania':'TZA','Mayotte':'MYT','Reunion':'REU','French Southern and Antarctic':'ATF'}
NUMFIX={699:356,251:250,757:756,579:578,842:840,490:158}
df=pd.read_pickle('country.pkl')
c=df[~df.CTY_CODE.str.startswith('0')][['CTY_CODE','CTYNAME']].drop_duplicates('CTY_CODE')
out={};bad=[]
for code,name in c.values:
    x=byname.get(name.strip().lower())
    if not x and name in FIX: x=byiso.get(FIX[name])
    if not x: bad.append(name); continue
    out[code]={'name':name,'iso3':x.get('PartnerCodeIsoAlpha3'),'ct':x['PartnerCode'],'m49':NUMFIX.get(x['PartnerCode'],x['PartnerCode'])}
print(len(out),bad)
json.dump(out,open('ctymap.json','w'))
