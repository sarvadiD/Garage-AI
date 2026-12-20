import {fmt} from './model'
import {reference,priceJob,asOf} from './pricing.mjs'
export function Kit({kit,t,expand=false}){
 if(!kit)return null
 return <details className="kit" open={expand}><summary>{t('Оцінка за цінами в Україні','Ukraine price estimate')} · ≈ {fmt(kit.total)} ₴</summary>
 <p>{kit.oil} · {kit.spec}</p>
 <small>{t('З фільтром орієнтовно','Approx. with filter')} {fmt(kit.liters)} {t('л','L')} · {t('до купівлі','buy')} {Math.ceil(kit.liters)} {t('л','L')}</small>
 {kit.lines.map(l=><a className="kitLine" key={l.sku} href={l.href} rel="noreferrer" target="_blank"><span>{l.labor?t('Робота СТО','Labor'):l.sku} ↗
 <small>{l.size?l.size+t(' л',' L')+' · '+l.qty+' × '+fmt(l.price)+' ₴':l.labor?t('Київ · КиївСхід','Kyiv · KyivSkhid'):t('Оливний фільтр','Oil filter')}</small></span>
 <b>{l.labor?t('від ','from '):''}{fmt(l.qty*l.price)} ₴</b></a>)}
 <small>{t('Ціни на ','Prices as of ')}{asOf.split('-').reverse().join('.')} · {t('Без доставки, ущільнень і додаткових робіт. Перед замовленням звір артикул за VIN, допуск оливи й ціну.','Excludes shipping, seals and extras. Check fit by VIN, oil approval and price before ordering.')}</small>
 <a href={kit.document} target="_blank" rel="noreferrer">Audi USA ↗</a><a href={kit.catalog} target="_blank" rel="noreferrer">MANN ↗</a>
 </details>
}
export function OilParts({c,t}){
 const kit=reference(c,'oil')
 return kit?<section className="parts oil6"><h2>{t('Олива та фільтр','Oil and filter')}</h2><Kit {...{kit,t}} expand/></section>:null
}
export function JobCost({c,x,t,go}){
 const {value,source}=priceJob(c,x)
 if(value==null)return null
 return <button className="cost6" onClick={()=>go(2)}>{t('Бюджет','Budget')} · {source==='catalog'?'≈ ':''}{fmt(value)} {c.currency==='UAH'?'₴':c.currency} →</button>
}
