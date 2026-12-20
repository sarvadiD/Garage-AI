export type Entry={id:string,title:string,date:string,kind:number,km:number,cost:number,note:string,file?:string}
export type Car={id:string,name:string,model:string,photo:number,unit:string,currency:string,km:number,next:number,status:number,log:Entry[],vin:string}
export const fmt=(n:number)=>n.toLocaleString('uk-UA',{maximumFractionDigits:2})
export const sum=(a:Entry[])=>Math.round(a.reduce((t,e)=>t+e.cost,0)*100)/100
export function calc(c:Car){
 const paid=c.log.filter(x=>x.kind<5),quotes=c.log.filter(x=>x.kind===5)
 const km=Math.max(c.km,...c.log.filter(e=>e.kind!==5).map(e=>e.km))
 return {paid,quotes,km,total:sum(paid),left:c.next?c.next-km:null,groups:Array.from({length:5},(_,i)=>sum(paid.filter(e=>e.kind===i)))}
}
export function estimate(s:string){
 const rows=s.split('\n').map(t=>t.trim()).filter(Boolean).map(t=>{
 const m=t.match(/([0-9]+(?:[ \u00a0]\d{3})*(?:[.,]\d{1,2})?)\s*(?:грн\.?|₴|EUR|USD|€|\$)?$/i)
 return {name:m?t.slice(0,m.index).trim():t,amount:m?Number(m[1].replace(/\s/g,'').replace(',','.')):null}})
 return {rows,value:Math.round(rows.reduce((t,r)=>t+(r.amount||0),0)*100)/100}
}
