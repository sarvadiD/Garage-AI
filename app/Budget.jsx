'use client'
import {Kit} from './Kit'
import {budget} from './budget.mjs'
import {fmt} from './model'
const date=s=>s.split('-').reverse().join('.')
const money=(n,u)=>fmt(n/100)+' '+(u==='UAH'?'₴':u)

export function Budget({cars,t,today,busy,save,show}){
 const b=budget(cars,today)
 if(!b.groups.length)return null
 const month=m=>new Intl.DateTimeFormat(t('uk-UA','en-GB'),{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(m+'-01'))
 function submit(e,c,key){
 e.preventDefault()
 const raw=new FormData(e.currentTarget).get('price')
 const budget={...c.budget}
 if(raw==='')delete budget[key]
 else budget[key]=Number(raw)
 save(c.id,budget)
 }
 return <section className="budget5">
 <h2>{t('Сімейний бюджет ТО','Family service budget')}<small>90 {t('днів','days')}</small></h2>
 <small>{date(today)} – {date(b.end)} · {t('Авто в гаражі','Current vehicles')} · {b.groups.length}</small>
 <div className="total5">{b.totals.map(([u,n])=>money(n,u)).join(' + ')||t('Вартість не визначено','No prices yet')}</div>
 <small>{t('З ціною','Priced')} · {b.count-b.missing} / {b.count} {b.missing>0&&t(' · Неповна сума',' · Partial total')}</small>
 {b.months.map(([id,n])=><div className="month5" key={id}><span>{month(id.slice(0,7))}</span><b>{money(n,id.slice(8))}</b></div>)}
 {b.groups.map(({c,jobs,subtotal,priced,uncertain})=><details className="car5" key={c.id} open={jobs.length>0}>
 <summary>{c.name} · {priced?money(subtotal,c.currency):jobs.length?t('Уточнити вартість','Add prices'):t('Немає робіт на період','No due dates in period')}</summary>
 {jobs.map(x=><div className="job5" key={x.key}>
 <small>{x.state==='due'?t('Уже час','Due now'):t('Орієнтовно ','Estimated ')+date(x.when)}</small>
 <b>{t(x.uk,x.en)}</b>
 <small>{x.value==null?t('Ціну не вказано','No price'):x.manual!=null?t('Твоя оцінка','Your estimate'):x.source==='catalog'?t('Орієнтир за цінами магазинів і СТО','Parts and labor estimate'):t('За останньою роботою в журналі','From last logged service')}</small>
 <Kit kit={x.kit} t={t}/>
 <form onSubmit={e=>submit(e,c,x.key)} key={String(x.manual)}>
 <input aria-label={t('Вартість','Cost')+' · '+t(x.uk,x.en)} name="price" type="number" min="0" max="99999999" step="0.01" inputMode="decimal" defaultValue={x.manual??''} placeholder={String(x.value??t('Сума','Amount'))}/><span>{c.currency==='UAH'?'₴':c.currency}</span>
 <button disabled={busy} className="sub">{t('Зберегти','Save')}</button></form></div>)}
 {!!uncertain&&<small>{t('Бракує даних для прогнозу','Missing schedule data')} · {uncertain}</small>}
 <button className="record" onClick={()=>show(c.id)}>{t('Відкрити план ТО','Open service plan')} →</button>
 </details>)}
 <small>{t('Враховано найближчий відомий строк кожної роботи та прострочені роботи. Без підтвердженої дати або прогнозу робота не входить до суми.','Includes the next known date per job and overdue work. Unscheduled work is excluded.')}</small>
 <small>{t('Введи суму за роботу й деталі. Очисти поле та збережи, щоб повернути автоматичну оцінку. Бюджет не змінює сплачених витрат.','Enter parts and labor. Clear and save to restore automatic pricing. Plans do not affect paid expenses.')}</small>
 </section>
}
