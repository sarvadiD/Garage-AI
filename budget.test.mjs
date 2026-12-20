import assert from 'node:assert/strict'
import {budget} from './app/budget.mjs'
const day='2026-12-20'
const q={status:0,id:'q8',year:2019,name:'Audi Q8',unit:'km',currency:'UAH',km:155000,next:158000,oilCycle:8000,readings:{[day]:155000},annual:24333,log:[{kind:0,date:'',km:150000,services:['oil','air','cabin'],cost:8550}]}
const calc=(...cars)=>budget(cars,day)
let b=calc(q)
assert.equal(b.count,1)
assert.equal(b.missing,0)
assert.deepEqual(b.totals,[['UAH',896100]])
assert.equal(b.groups[0].jobs[0].uk,'Замінити моторну оливу й фільтр')
const item=b.groups[0].jobs[0].key
const manual={...q,budget:{[item]:3500.75}}
b=calc(manual,{...manual,id:'other',serviceProfile:'q8',currency:'EUR'},{...manual,status:1})
assert.deepEqual(b.totals,[['UAH',350075],['EUR',350075]])
assert.equal(b.missing,0)
assert.equal(b.groups.length,2)
assert.equal(b.months[0][0],'2027-02 EUR')
assert.equal(calc({...manual,annual:1000}).count,0)
assert.equal(calc({...manual,annual:0}).count,0)
assert.equal(calc({...q,log:[{...q.log[0],services:['oil']}]}).totals[0][1],855000)
assert.equal(calc({...manual,log:[{...q.log[0],km:158000}],next:166000,readings:{[day]:158000},annual:48000}).totals[0][1],896100)
assert.equal(calc({...q,km:160000}).count,1)
assert.equal(q.log[0].cost,8550)
console.log('14 budget checks passed')
