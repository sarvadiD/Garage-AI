import {garageServer} from './server.mjs'
import {once} from 'node:events'
import {strict as assert} from 'node:assert'
import type {AddressInfo} from 'node:net'
import {snapshot} from '../app/service.mjs'
import {demo} from './demo.mjs'
import {budget} from '../app/budget.mjs'
import {readFileSync} from 'node:fs'
const server=garageServer()
server.listen(0,'127.0.0.1')
await once(server,'listening')
try{
 const base='http://127.0.0.1:'+(server.address() as AddressInfo).port
 const url=base+'/api/garage'
 const post=(body:string,headers:Record<string,string>={},address=url)=>fetch(address,{method:'POST',headers:{'x-garage':'1',...headers},body})
 const {rev,cars}=await (await post('',{'x-start':'1'})).json() as {rev:number,cars:any[]}
 assert.equal(cars.length,3)
 assert.equal(budget(demo('2026-12-20'),'2026-12-20').count,1)
 assert.deepEqual(snapshot(demo('2026-12-20')[0],48000,'2026-12-20'),JSON.parse(readFileSync('ios/example.json','utf8')))
 const save=JSON.stringify({rev,cars:cars.slice(1)})
 assert.equal((await post(save,{origin:'https://example.com'})).status,403)
 assert.equal((await post(save)).status,200)
 assert.equal((await post(save)).status,409)
 assert.deepEqual(await (await fetch(url)).json(),{cars:cars.slice(1),rev:rev+1})
 const file=url+'?file='+crypto.randomUUID()
 assert.equal((await post('x',{},file)).status,415)
 assert.equal((await post('sample',{'content-type':'application/pdf'},file)).status,200)
 assert.equal(await (await fetch(file)).text(),'sample')
 await post('',{'x-delete':'1'},file)
 assert.equal((await fetch(file)).status,404)
 assert.equal((await post('bad',{},base+'/api/vin')).status,400)
 assert.deepEqual(await (await fetch(base+'/api/advisor')).json(),{ready:false})
 console.log('Local API and WidgetKit fixture checks passed')
}finally{server.close()}
