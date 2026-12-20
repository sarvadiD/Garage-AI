import {profile,tags} from './service.mjs'
export const asOf='2026-12-20'
const kits={
 q8:{liters:7.6,spec:'VW 508 00 · 0W-20',doc:'10172532-0001',oil:'VAG LongLife IV',filter:'HU 7049 z',
 parts:[['GS65577M4',5,4639,'https://to24.com.ua/ua/buy/vag-gs65577m4'],['GS65577M2',1,889,'https://to24.com.ua/ua/buy/vag-gs65577m2']],
 filterPrice:855,link:'https://exist.ua/uk/mann-filter-brand/filtr-masljanyj-hu-7049-z-50047279/'},
 a5:{liters:5.2,spec:'VW 504 00 · 0W-30',doc:'10164490-0001',oil:'VAG LongLife III FE',filter:'HU 6013 z',
 parts:[['GS55545M4',5,1845,'https://avtor.net.ua/motorna-olyva-vw-vag-longlife-iii-fe-0w30-5l/'],['GS55545M2',1,475,'https://avtor.net.ua/motorna-olyva-vw-vag-longlife-iii-fe-0w30-1l/']],
 filterPrice:531,link:'https://exist.ua/uk/mann-filter-brand/filtr-masljanyj-hu-6013-z-45499504/'}
}
export function reference(c,id){
 const k=kits[profile(c)]
 if(id!=='oil'||!k?.parts)return null
 const lines=k.parts.map(([sku,size,price,href])=>({sku,size,price,href,qty:size===5?1:Math.ceil(k.liters-5)}))
 lines.push({sku:'MANN-FILTER '+k.filter,price:k.filterPrice,qty:1,href:k.link},
 {labor:true,sku:'КиївСхід',price:800,qty:1,href:'https://kyivshid.com.ua/tsiny/'})
 return {lines,spec:k.spec,liters:k.liters,oil:k.oil,filter:k.filter,
 total:lines.reduce((n,x)=>n+x.qty*x.price,0),
 catalog:'https://www.mann-filter.com/us-en/catalog/search-results/product.html/'+k.filter.replaceAll(' ','').toLowerCase()+'_mann-filter.html',
 document:'https://static.nhtsa.gov/odi/tsbs/'+(profile(c)==='q8'?'2020':'2019')+'/MC-'+k.doc+'.pdf'}
}
export function priceJob(c,x){
 const key=[x.id,x.target||'',x.date||''].join('-')
 const manual=c.budget?.[key]
 const last=x.last
 const single=last&&last.cost>0&&tags(c,last).length===1&&Array.isArray(last.services)
 const kit=c.currency==='UAH'?reference(c,x.id):null
 const source=manual!=null?'manual':single?'log':kit?'catalog':'none'
 const value=manual??(single?last.cost:kit?.total??null)
 return {key,value,manual,source,kit}
}
