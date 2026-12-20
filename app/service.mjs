export const profiles={
 q8:['Q8 55 TFSI · 2019','10161663-0001'],
 a5:['A5 45 TFSI · 2020','10164490-0001'],
 ev:['e-tron · 2019','10158493-9999']
}
export function profile(c){
 if(c.serviceProfile!==undefined)return profiles[c.serviceProfile]?c.serviceProfile:''
 const year=Number(c.modelYear||c.year)
 if(c.id==='q8'&&c.name==='Audi Q8'&&year===2019)return 'q8'
 if(c.id==='a5'&&c.name==='Audi A5 Coupé'&&year===2020)return 'a5'
 if(c.garageV3&&c.name==='Audi e-tron'&&year===2019)return 'ev'
 return ''
}
export function tasks(p){
 if(!profiles[p])return []
 const ev=p==='ev'
 return [
 ['inspection',10000,1,'Перевірити колодки й пройти загальний огляд','Check brake pads and inspect vehicle'],
 ev?['evcheck',10000,1,'Перевірити шини, підвіску та щітки','Inspect tires, suspension and wipers']:['oil',10000,1,'Замінити моторну оливу й фільтр','Change engine oil and filter'],
 ['standard',20000,2,'Розширене ТО з перевіркою гальм, кузова й систем охолодження','Standard service including brakes, body and cooling systems'],
 ['cabin',20000,2,'Замінити салонний фільтр','Replace cabin filter'],
 ['brake',0,2,'Замінити гальмівну рідину','Change brake fluid'],
 ...(ev?[
 ['hv',20000,2,'Перевірити зарядний роз’єм, високовольтні кабелі та охолодження. Обслужити передній привід за інструкцією Audi','Inspect charging port, HV cables and cooling. Service front drive per Audi instructions'],
 ['rear',30000,2,'Замінити картридж охолодження заднього приводу','Replace rear drive coolant cartridge','km']
 ]:[
 ['plugs',40000,6,'Замінити свічки запалювання','Replace spark plugs'],
 ['air',60000,0,'Замінити повітряний фільтр двигуна','Replace engine air filter'],
 ['roof',20000,2,'Перевірити дренаж панорамного даху, якщо є','Check panoramic roof drains if equipped']
 ]),
 ...(p==='a5'?[['stronic',40000,0,'Замінити рідину S tronic, якщо встановлено','Change S tronic fluid if equipped']]:[]),
 ...(p!=='a5'?[['scent',0,2,'Замінити картриджі ароматизатора, якщо є','Replace fragrance cartridges if equipped']]:[])
 ].map(([id,distance,years,uk,en,unit='mi'])=>({id,distance,years,uk,en,unit}))
}
export function tags(c,x){
 if(x.kind>1)return []
 if(Array.isArray(x.services))return x.services
 return []
}
export function addYears(date,years){
 const d=new Date(date+'T00:00:00Z'),m=d.getUTCMonth()
 d.setUTCFullYear(d.getUTCFullYear()+years)
 if(d.getUTCMonth()!==m)d.setUTCDate(0)
 return d.toISOString().slice(0,10)
}
export function plan(c,now,today){
 return tasks(profile(c)).map(task=>{
 const records=c.log.filter(x=>tags(c,x).includes(task.id))
 const last=records.sort((a,b)=>b.km-a.km||b.date.localeCompare(a.date))[0]
 const step=Math.round(task.distance*(task.unit===c.unit?1:task.unit==='mi'?1.609344:1/1.609344))
 const target=step&&last?.km?last.km+step:null
 const date=task.years&&last?.date?addYears(last.date,task.years):null
 const remaining=target!==null&&now?target-now:null
 const days=date?(Date.parse(date)-Date.parse(today))/86400000:null
 const missing=!!((step&&remaining===null)||(task.years&&!date))
 const state=remaining!==null&&remaining<=0||days!==null&&days<=0?'due':remaining!==null&&remaining<=(c.unit==='mi'?621:1000)||days!==null&&days<=30?'soon':missing?'missing':'later'
 return {...task,step,last,target,date,remaining,days,missing,state}
 })
}
const patterns={oil:/моторн.*олив|олив.*двигун|engine lubricant|моторн.*масл|масл.*двигател|engine oil|масл.*двигун/i,cabin:/салон|cabin filter/i,air:/воздушн|повітрян|air filter/i,plugs:/свеч|свіч|spark plug/i,brake:/тормозн.*жидк|гальмівн.*рідин|brake fluid/i,stronic:/s[ -]?tronic/i}
export function matches(text,plan){
 return plan.filter(x=>patterns[x.id]?.test(text))
}
export function trip(items,distance){
 return {crossing:items.filter(x=>x.remaining!==null&&x.remaining<=distance||x.days!==null&&x.days<=0),incomplete:items.filter(x=>x.missing)}
}

export function snapshot(c,km,today) {
 const items=plan(c,km,today)
 const byKm=items.filter(x=>x.remaining!==null).sort((a,b)=>a.remaining-b.remaining)[0]
 const custom=c.next>0&&(!byKm||c.next<=byKm.target)
 return {schema:'garage-car-v1',vehicle:c.name.replace(/[A-HJ-NPR-Z0-9]{17}/gi,'…').slice(0,48),unit:c.unit==='mi'?'mi':'km',odometer:km||null,target:custom?c.next:byKm?.target??null,personal:!!custom,deadline:items.map(x=>x.date).filter(Boolean).sort()[0]||null,incomplete:!items.length||items.some(x=>x.missing),updated:today}
}
