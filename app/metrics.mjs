export const validVin=v=>/^[A-HJ-NPR-Z0-9]{17}$/.test(v)
export const normalize=v=>(v||'').toUpperCase().replace(/[\s-]/g,'')
export function decode(result){
 const r=result?.Results?.[0]
 if(!r||!r.Make||!r.Model||!/^0(?:,|$)/.test(r.ErrorCode||''))return null
 return {name:r.Make+' '+r.Model, modelYear:/^\d{4}$/.test(r.ModelYear)?r.ModelYear:'',model:[r.Trim,r.BodyClass,r.DisplacementL&&Number(r.DisplacementL)>0?Number(r.DisplacementL).toFixed(1)+' L':'',r.FuelTypePrimary,r.DriveType].filter(x=>x&&x!=='Not Applicable').join(' · ').slice(0,100)}
}
export function stats(car,period=''){
 const paid=car.log.filter(x=>x.kind<5)
 const entries=paid.filter(x=>!period||x.date?.startsWith(period))
 const sum=items=>items.reduce((a,x)=>a+Math.round(x.cost*100),0)/100
 const total=sum(entries),groups=[0,1,2,3,4].map(k=>sum(entries.filter(x=>x.kind===k)))
 const end=Math.max(car.km||0,...car.log.filter(x=>x.kind<5).map(x=>x.km||0))
 const distance=car.startKm!==undefined&&car.startKm!==''&&end>+car.startKm?end-Number(car.startKm):0
 const monthly={}
 for(const e of entries)if(e.date&&e.cost>0){const m=e.date.slice(0,7);monthly[m]=(monthly[m]||0)+e.cost}
 const months=Object.entries(monthly).sort(([a],[b])=>b.localeCompare(a))
 const net=car.purchasePrice!==''&&car.purchasePrice!=null&&car.residual!==''&&car.residual!=null?+car.purchasePrice+total-car.residual:null
 return {entries,groups,total,months,undated:sum(paid.filter(x=>!x.date)),missing:entries.filter(x=>!x.cost).length,distance:period?0:distance,net:period?null:net}
}
export function checkRows(rows,quoted){
 const clean=s=>s.toLowerCase().replace(/\s+/g,' ').trim()
 const names=rows.map(x=>clean(x.name))
 return {repeated:[...new Set(names.filter((s,i)=>s&&names.indexOf(s)!==i))],unknown:rows.filter(x=>x.amount===null).length,diff:quoted===''?null:(Math.round(100*quoted)-rows.reduce((a,x)=>a+Math.round((x.amount||0)*100),0))/100}
}
