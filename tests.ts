import {calc,estimate} from './app/model'
import assert from 'node:assert/strict'
import {demo} from './local/demo.mjs'
const samples=demo()
let q=calc(samples[0]),a=calc(samples[1])
assert.equal(q.total,7500);assert.equal(q.left,3000);assert.equal(a.total,0);assert.equal(a.quotes.length,1)
assert.equal(calc({...samples[0],km:51500}).left,-500)
assert.equal(estimate('Цепь 4 885 грн\nКрышка 1 804,50').value,6689.50)
assert.equal(estimate('Деталь без цены').rows[0].amount,null)
assert.equal(estimate('Part 1250\nLabor 330').value,1580)
console.log('8 checks passed')
