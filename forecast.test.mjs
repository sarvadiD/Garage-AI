import assert from 'node:assert/strict'
import {forecast,rollOil,calendar,pace} from './app/forecast.mjs'
const today='2026-12-20'
const old={id:'q8',name:'Audi Q8',km:150200,year:2019,unit:'km',next:158000,log:[{id:'b',services:['oil', 'cabin', 'air'],date:'',km:150000,kind:0},{id:'a',services:['brake'],date:'',km:150200,kind:1},{id:'z',date:'2026-06-25',kind:5,km:151000}]}
const q={...old,km:155000,oilCycle:8000,readings:{'2026-06-23':143000,[today]:155000}}
const {speed,near,later}=forecast(q,q.km,today)
assert.equal(q.km,155000)
assert.equal(speed.monthly,2028)
assert.equal(speed.annual,24333)
assert.equal(near.length,1)
const [x]=near
assert.equal(x.remaining,3000)
assert.equal(x.id,'oil')
assert.equal(x.when,'2027-02-03')
assert.equal(x.remind,'2027-01-20')
assert.equal(later.at(-1).id,'air')
assert.equal(forecast(q,q.km,'2027-01-21').near[0].state,'soon')
assert.equal(forecast(q,q.km,'2027-01-21').near[0].when,x.when)
assert.equal(forecast({...q,annual:36500,lead:7},q.km,today).near[0].remind,'2027-01-12')
assert.equal(rollOil(q,[...q.log,{kind:0,services:['oil'],km:158120}]),166120)
assert.equal(forecast({...q,log:[{...q.log[0],date:'2025-12-30'}]},q.km,today).near[0].when,'2026-12-30')
assert.equal(forecast({...q,log:[{...q.log[0],date:'2025-12-19'}]},q.km,today).near[0].state,'due')
assert.equal(pace(old,old.km,today).daily,0)
assert.equal(pace({...q,readings:{[today]:155000,'2026-12-19':154900}},155000,today).daily,0)
const file=calendar(q,x,x.uk)
assert.match(file,/DTSTART;VALUE=DATE:20270203/)
assert.match(file,/TRIGGER:-P14D/)
assert.ok(file.split('\r\n').every(s=>Buffer.byteLength(s)<=75))
console.log('20 forecast checks passed')
