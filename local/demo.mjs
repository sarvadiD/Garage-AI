export function demo(today = new Date().toISOString().slice(0,10)){
 const previous = new Date(Date.parse(today) - 90*86400000).toISOString().slice(0,10)
 const base={unit:'km',currency:'UAH',status:0,photo:-1,vin:'',next:0,log:[]}
 return [
  {...base,id:'demo-1',name:'Audi Q8',model:'55 TFSI · Демо',year:2019,serviceProfile:'q8',
   km:48000,next:51000,oilCycle:8000,readings:{[previous]:43000,[today]:48000},
   log:[{id:'oil-demo',title:'Олива та фільтри',kind:0,cost:7500,km:43000,date:previous,services:['oil','air','cabin'],note:'Демонстраційний запис'}]},
  {...base,id:'demo-2',name:'Audi A5 Coupé',model:'45 TFSI · Демо',year:2020,serviceProfile:'a5',km:32000,
   log:[{id:'quote-demo',kind:5,title:'Кошторис СТО',note:'Демонстраційний запис',date:today,km:32000,cost:2200}]},
  {...base,id:'demo-3',name:'Audi e-tron',model:'Демо',year:2019,serviceProfile:'ev',km:25000}
 ]
}
