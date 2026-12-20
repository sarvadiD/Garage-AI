import {plan,profile,tags} from './service.mjs'
const day=86400000
const span=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/day)
export const shift=(d,n)=>new Date(Date.parse(d)+day*n).toISOString().slice(0,10)
const valid=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&shift(d,0)===d

export function rollOil(c,log){
 if(!c.oilCycle||!['q8','a5'].includes(profile(c)))return c.next
 const last=Math.max(0,...log.filter(x=>tags(c,x).includes('oil')).map(x=>x.km||0))
 return last?last+c.oilCycle:c.next
}
export function pace(c,km,today){
 const map=new Map()
 for(const x of c.log)if(x.kind<5&&x.km>0&&valid(x.date)&&x.date<=today)map.set(x.date,Math.max(map.get(x.date)||0,x.km))
 for(const [date,value] of Object.entries(c.readings||{}))if(valid(date)&&date<=today&&value>0)map.set(date,Math.max(map.get(date)||0,+value))
 const points=[...map].sort(([a],[b])=>b.localeCompare(a))
 const [end,last]=points[0]||[]
 const base=last===km?end:null
 const prev=base&&points.filter(([d,v])=>v<km&&span(d,base)>=30&&span(d,base)<=365)
 .sort(([a],[b])=>Math.abs(span(a,base)-180)-Math.abs(span(b,base)-180))[0]
 const days=prev?span(prev[0],base):0
 const manual=Number(c.annual)>0
 const daily=manual?+c.annual/365:days?(km-prev[1])/days:0
 return {base,days,prev,manual,daily,annual:Math.round(daily*365),monthly:Math.round(daily*365/12)}
}
export function forecast(c,km,today){
 const speed=pace(c,km,today), lead=c.lead??14
 const items=plan(c,km,today)
 const oil=items.find(x=>x.id==='oil')
 if(c.next>0){
 const linked=c.oilCycle&&oil&&oil.last?.km+c.oilCycle===c.next&&c.next<=oil.target
 const x=linked?oil:{id:'personal',uk:'Особисте ТО',en:'Personal service',missing:false,date:null}
 x.personal=true
 x.factory=x.target
 x.target=c.next
 x.remaining=km?c.next-km:null
 if(!linked)items.push(x)
 }
 for(const x of items){
 const days=speed.daily&&speed.base&&x.remaining>0?Math.ceil(x.remaining/speed.daily):null
 x.eta=days&&days<36500?shift(speed.base,days):null
 x.when=[x.date,x.eta].filter(Boolean).sort()[0]||null
 const due=x.remaining!==null&&x.remaining<=0||x.date&&x.date<=today
 x.remind=x.when?shift(x.when,-lead):null
 x.state=due?'due':x.remind&&x.remind<=today?'soon':x.when||x.remaining!==null?'later':'missing'
 x.near=due||x.when&&span(today,x.when)<=90||x.remaining!==null&&x.remaining<=(c.unit==='mi'?3107:5000)
 }
 const rank={due:0,soon:1,later:2,missing:3}
 items.sort((a,b)=>rank[a.state]-rank[b.state]||Number(!!b.near)-Number(!!a.near)||(a.when||'9999').localeCompare(b.when||'9999')||(a.remaining??Infinity)-(b.remaining??Infinity))
 const timed=items.filter(x=>x.state!=='missing')
 const near=timed.filter(x=>x.near)
 if(!near.length&&timed.length)near.push(timed[0])
 return {speed,lead,near,later:timed.filter(x=>!near.includes(x)),unknown:items.filter(x=>x.state==='missing')}
}
export function calendar(c,x,title,now=new Date()){
 const esc=s=>s.replaceAll('\\','\\\\').replace(/[\r\n]+/g,' ').replace(/[,;]/g,v=>'\\'+v)
 const stamp=now.toISOString().slice(0,19).replace(/[-:]/g,'')+'Z'
 const date=d=>d.replaceAll('-','')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Garage//Service//EN','BEGIN:VEVENT',
 'UID:'+String(c.id).replace(/[^a-zA-Z0-9-]/g,'')+'-'+x.id+'-'+date(x.when)+'@garage.local','DTSTAMP:'+stamp,
 'DTSTART;VALUE=DATE:'+date(x.when),'DTEND;VALUE=DATE:'+date(shift(x.when,1)),
 'SUMMARY:'+esc(c.name+' · '+title),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(title),
 'TRIGGER:-P'+(c.lead??14)+'D','END:VALARM','END:VEVENT','END:VCALENDAR']
 return lines.map(line=>{
 let n=0,out=''
 for(const ch of line){const size=new TextEncoder().encode(ch).length;if(n+size>74){out+='\r\n ';n=1}out+=ch;n+=size}
 return out
 }).join('\r\n')+'\r\n'
}
