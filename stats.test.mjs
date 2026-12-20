import {stats,decode,normalize,validVin,checkRows} from './app/metrics.mjs'
import assert from 'node:assert/strict'
const c={km:12000,startKm:'10000',purchasePrice:5000,residual:4000,log:[
 {date:'2025-01-01',kind:0,cost:101.15,km:10200},
 {date:'2025-03-01',kind:2,cost:10.25,km:10300},
 {date:'',kind:1,cost:25.1,km:10000},
 {date:'2026-03-01',kind:5,cost:2500,km:20000},
 {date:'2026-03-05',kind:6,cost:20,km:12000}]}
assert.equal(stats(c).total,136.5)
assert.equal(stats(c).net,1136.5)
assert.equal(stats(c).distance,2000)
assert.equal(stats(c,'2025').total,111.4)
assert.equal(stats(c,'2025-03').total,10.25)
assert.equal(stats(c,'2026').total,0)
assert.equal(stats(c,'2025').undated,25.1)
assert.equal(stats(c,'2025').net,null)
assert.equal(stats({...c,startKm:''}).distance,0)
assert.equal(stats({...c,residual:''}).net,null)
assert.equal(stats({...c,residual:'0'}).net,5136.5)
assert.ok(validVin(normalize('1hgcm8263-3a004352')))
assert.equal(validVin('IIIIIIIIIIIIIIIII'),false)
assert.equal(decode({Results:[{ErrorCode:'5',Make:'A',Model:'B'}]}),null)
assert.equal(decode({Results:[{ErrorCode:'0',Make:'A',Model:'B',ModelYear:'2019'}]}).modelYear,'2019')
assert.deepEqual(checkRows([{name:'Ремень',amount:10},{name:' ремень ',amount:25}],40),{unknown:0,repeated:['ремень'],diff:5})
console.log('16 cost, VIN and quote checks passed')
