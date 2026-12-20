import {forecast,shift} from './forecast.mjs'
import {priceJob} from './pricing.mjs'

export function budget(cars,today){
 const end=shift(today,90),totals=new Map(),months=new Map()
 let missing=0,count=0
 const groups=cars.filter(c=>c.status===0).map(c=>{
 const km=Math.max(c.km||0,...c.log.filter(x=>x.kind!==5).map(x=>x.km||0))
 const {near,later,unknown}=forecast(c,km,today)
 const list=[...near,...later].filter(x=>x.state==='due'||x.when&&x.when<=end)
 let subtotal=0,priced=0
 const jobs=list.map(x=>{
 const pricing=priceJob(c,x),value=pricing.value
 const month=x.state==='due'||x.when<=today?today.slice(0,7):x.when.slice(0,7)
 count++
 if(value==null)missing++
 else{
 const cents=Math.round(value*100)
 subtotal+=cents;priced++
 totals.set(c.currency,(totals.get(c.currency)??0)+cents)
 const id=month+' '+c.currency
 months.set(id,(months.get(id)??0)+cents)
 }
 return {...x,...pricing,month}
 })
 return {c,jobs,subtotal,priced,uncertain:unknown.length+near.filter(x=>!x.when&&x.state!=='due').length}
 })
 return {groups,totals:[...totals],months:[...months].sort(([a],[b])=>a.localeCompare(b)),missing,count,end}
}
