import assert from 'node:assert/strict'
import {reference,priceJob} from './app/pricing.mjs'
import {parseInvoice} from './app/scan.mjs'
const q={serviceProfile:'q8',currency:'UAH'}
const kit=reference(q,'oil')
assert.equal(kit.total,8961)
assert.equal(kit.lines[1].qty,3)
assert.equal(reference({serviceProfile:'a5'},'oil').total,3651)
assert.equal(reference({serviceProfile:'ev'},'oil'),null)
assert.equal(reference(q,'air'),null)
assert.equal(priceJob({...q,currency:'USD'},{id:'oil'}).value,null)
assert.equal(priceJob(q,{id:'oil',last:{cost:5432,kind:0,services:['oil']}}).value,5432)
assert.equal(priceJob({...q,budget:{'oil--':0}},{id:'oil'}).value,0)
assert.equal(priceJob(q,{id:'oil',last:{cost:5432,kind:0,services:['oil','cabin']}}).value,8961)
const test=parseInvoice('Покупець Київ\nОлива 4 639,00 грн\nФільтр 855.00\nРобота 800\nВсього: 6 294,00\nПДВ 100,00')
assert.equal(test.lines,'Олива 4639.00\nФільтр 855.00\nРобота 800')
assert.equal(test.total,'6294.00')
assert.equal(test.excluded.length,2)
assert.equal(parseInvoice('Total 525 USD').total,'525')
assert.equal(parseInvoice('12\nНомер 12345\nVIN 1000').lines,'')
assert.equal(parseInvoice('Фільтр | 1 | 855,00').lines,'Фільтр 1\t855.00')
assert.equal(parseInvoice('Сервіс 1  800').lines,'Сервіс 1\t800')
const amounts=Array.from({length:20},(_,i)=>(i+1)*120)
const table=amounts.map((a,i)=>{
 const n=({3:2,4:6,8:2,9:2,15:2})[i]||1
 return [i+1,'Деталь','шт.',n,(a/n).toLocaleString('uk-UA')+',00',a.toLocaleString('uk-UA')+',00'].join(' ')
}).join('\n')
const scanned=parseInvoice(table+'\nВсього: 25 200,00 грн')
assert.equal(scanned.total,'25200.00')
assert.equal(scanned.lines.split('\n').length,20)
assert.equal(scanned.lines.split('\n').reduce((a,b)=>a+Number(b.split(/\s+/).at(-1)),0),Number(scanned.total))
console.log('Pricing, invoice and 20-row table checks passed')
