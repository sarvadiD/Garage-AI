import React from 'react'
import {renderToStaticMarkup as render} from 'react-dom/server'
import {Care,Summary,Trip,Mark,Profile,Compare,Parts} from './app/Care'
import {Advisor} from './app/Features'
import assert from 'node:assert/strict'
Object.assign(globalThis,{React})
for(const serviceProfile of ['q8','a5','ev','']){
 const c={id:'q8',name:'Audi Q8',year:2019,serviceProfile,unit:'km',log:[{id:'b',services:['oil', 'cabin', 'air'],title:'ТО',date:'',kind:0,km:150000}]}
 const props={c,busy:false,savePrefs:()=>{},a:{km:150200,left:7800},en:false,open:()=>{},D:()=>{},go:()=>{},t:(a:string)=>a,unit:'км',today:'2026-12-20',draft:c.log[0],text:'масло двигателя'}
 const body=render(<><Care {...props}/><Summary {...props}/><Trip {...props}/><Mark {...props}/><Profile {...props}/><Compare {...props}/><Parts {...props}/><Advisor {...props}/></>)
 if(serviceProfile)assert.match(body,/static.nhtsa.gov/)
 if(serviceProfile==='q8')assert.match(body,/A621S/)
 if(serviceProfile==='a5')assert.match(body,/A297S/)
 if(serviceProfile==='ev')assert.ok(!body.includes('Замінити моторну оливу'))
}
console.log('4 render scenarios passed')
const car={id:'demo',serviceProfile:'q8',unit:'km',name:'Audi Q8',year:2019,km:155000,readings:{'2026-06-23':143000,'2026-12-20':155000},next:158000,oilCycle:8000,log:[{id:'b',services:['oil', 'cabin', 'air'],date:'',km:150000,kind:0}]}
const screen=render(<Care c={car} a={{km:car.km}} today="2026-12-20" t={(a:string)=>a} unit="км" open={()=>{}} go={()=>{}} busy={false} savePrefs={()=>{}}/>)
assert.match(screen,/03.02.2027/)
assert.match(screen,/20.01.2027/)
assert.ok(screen.indexOf('Замінити моторну оливу')<screen.indexOf('Пізніше')&&screen.indexOf('Пізніше')<screen.indexOf('Замінити повітряний'))
import {Budget} from './app/Budget'
import Garage from './app/page'
assert.match(render(<Garage/>),/Garage AI/)
for(const en of [false,true]){
 const text=render(<Budget cars={[{...car,status:0,currency:'UAH'}]} today="2026-12-20" busy={false} save={()=>{}} show={()=>{}} t={(a:string,b:string)=>en?b:a}/>)
 assert.match(text,en?/Family service budget/:/Сімейний бюджет ТО/)
 assert.match(text,en?/Change engine oil/:/Замінити моторну оливу/)
 assert.ok(!/[ыэёъЫЭЁЪ]/.test(text))
}
