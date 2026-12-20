'use client'
import {Trip,Brief} from './Care'
import {plan,profile,profiles} from './service.mjs'
import {useState,useEffect} from 'react'
import {ArrowUpRight,CarFront,ChevronRight,ScanLine,Paperclip,CalendarDays,Sparkles} from 'lucide-react'
import {normalize,validVin,stats,checkRows} from './metrics.mjs'
import {fmt} from './model'

export function Vin({draft,D,t}){
 const vin=normalize(draft.vin)
 const [result,set]=useState(null)
 const [loading,busy]=useState(false)
 async function lookup(){
 busy(true);set(null)
 try{
 const res=await fetch('/api/vin',{method:'POST',headers:{'x-garage':'1'},body:vin})
 if(!res.ok)throw Error()
 set({vin,car:(await res.json()).vehicle})
 }catch{set({vin,error:true})}finally{busy(false)}
 }
 return <div className="vinbox"><label>VIN<input autoCapitalize="characters" autoComplete="off" maxLength={24} value={draft.vin||''} onChange={e=>{D({...draft,vin:normalize(e.target.value)});set(null)}} pattern="[A-HJ-NPR-Z0-9]{17}" placeholder={t('17 символів','17 characters')}/></label>
 <button type="button" className="sub" disabled={loading||!validVin(vin)} onClick={lookup}><ScanLine size={17}/>{loading?'…':t('Визначити за VIN','Decode VIN')}</button>
 <small>{t('Після натискання VIN буде надіслано до NHTSA (США). Для європейських авто дані можуть бути неповними.','Sends the VIN to US NHTSA on tap. EU coverage varies.')}</small>
 {result?.vin===vin&&(result.car?<div><b>{result.car.name} · {result.car.modelYear}</b><p>{result.car.model}</p><button type="button" className="primary" onClick={()=>{D({...draft,...Object.fromEntries(Object.entries(result.car).filter(([k,v])=>v&&!draft[k]))});set(null)}}>{t('Заповнити порожні поля','Fill blank fields')}</button></div>:<p>{result.error?t('Сервіс недоступний. Можна заповнити вручну.','Service unavailable. Enter manually.'):t('Немає однозначної відповіді, перевір VIN.','No reliable match. Check VIN.')}</p>)}</div>
}

export function Journey({cars,t,people,select,url}){
 const [who,set]=useState('')
 const list=cars.map((car,i)=>({...car,i})).filter(v=>v.status!==2&&(!who||v.driver===who)).sort((a,b)=>(+a.bought||9999)-(+b.bought||9999))
 return <section className="journey"><h2>{t('Історія родини','Family timeline')}<select aria-label={t('Водій','Driver')} value={who} onChange={e=>set(e.target.value)}><option value="">{t('Усі','All')}</option>{Object.entries(people).filter(([k])=>cars.some(c=>c.driver===k)).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></h2>
 {list.map(v=><button className="chapter" key={v.id} onClick={()=>select(v.i)}><time>{v.bought||'—'}</time><span className="frame">{v.cover?<img src={url(v.cover)} alt="" loading="lazy"/>:<CarFront/>}</span><span className="fill"><b>{v.name}</b><small>{[v.driver&&people[v.driver],v.status===0&&t('У гаражі','Current'),!v.bought&&t('Рік придбання невідомий','Purchase year unknown')].filter(Boolean).join(' · ')}</small>{v.previous&&<small>{t('Замість ','Replaced ')+v.previous}</small>}</span><ChevronRight size={16}/></button>)}
 {!list.length&&<p>{t('За цим фільтром авто немає','No matching cars')}</p>}</section>
}

export function Costs({c,t,unit,money,kinds,colors,rows,edit}){
 const [period,set]=useState('')
 const s=stats(c,period),years=[...new Set(c.log.filter(x=>x.kind<5&&x.date).map(x=>x.date.slice(0,4)))].sort().reverse()
 const max=Math.max(1,...s.months.map(x=>x[1]))
 const allMonths=stats(c).months
 return <div className="costs"><section><h2>{t('Витрати за журналом','Logged expenses')}<select aria-label={t('Період','Period')} value={period} onChange={e=>set(e.target.value)}><option value="">{t('Увесь час','All time')}</option>{years.map(y=><optgroup key={y} label={y}><option value={y}>{y}</option>{allMonths.filter(([m])=>m.startsWith(y)).map(([m])=><option key={m}>{m}</option>)}</optgroup>)}</select></h2>
 <div className="figures"><div><small>{t('Записано','Logged')}</small><b>{money(s.total)}</b></div><div><small>{s.net==null?t('Витрати за','Expenses per'):t('Володіння за','Ownership per')} 1 {unit}</small><b>{s.distance?money((s.net??s.total)/s.distance):'—'}</b></div><div><small>{t('Вартість володіння','Ownership cost')}</small><b>{s.net===null?'—':money(s.net)}</b></div></div>
 {!period&&<><p>{t('Витрати плюс ціна придбання мінус поточна вартість або ціна продажу. Для розрахунку на кілометр потрібен початковий пробіг.','Expenses plus purchase price less resale or current value. Set initial mileage to calculate cost per distance.')}</p><button className="sub" onClick={edit}>{t('Вказати ціни й початковий пробіг','Set values and start mileage')}<ArrowUpRight size={16}/></button></>}
 {period&&<p>{t('За період враховано лише витрати з датами. Для повної вартості володіння вибери «Увесь час».','Only dated expenses. Select All time for ownership metrics.')}</p>}
 {s.undated>0&&<p>{t('Без дати','Undated')} · {money(s.undated)} {period?t('поза періодом','excluded'):t('у загальній сумі','included')}</p>}
 {s.missing>0&&<small>{t('Записів без ціни','Missing prices')} · {s.missing}</small>}</section>
 <div className="grid"><section><h2>{t('За місяцями','By month')}</h2>{s.months.map(([m,n])=><div key={m} className="month"><span>{m}</span><div><i style={{width:n/max*100+'%'}}/></div><b>{money(n)}</b></div>)}{!s.months.length&&<p>{t('Додай дати до оплачених робіт','Date your expenses to see a chart')}</p>}</section>
 <section><h2>{t('Категорії','Categories')}</h2>{s.groups.map((n,i)=><div key={i} className="key"><i style={{background:colors[i]}}/>{kinds[i]}<b>{money(n)}</b></div>)}</section></div>
 <section><h2>{t('Сплачено','Paid')}</h2>{rows(s.entries.filter(x=>x.cost).sort((a,b)=>b.date.localeCompare(a.date)))}<h2>{t('Кошториси поза підсумками','Quotes excluded')}</h2>{rows(c.log.filter(x=>x.kind===5&&x.date.startsWith(period)))}</section></div>
}

export function Advisor({c,a,t,unit,open,en,go,today}){
 const [ready,set]=useState(false),[q,ask]=useState(''),[file,pick]=useState(null),[answer,reply]=useState(''),[busy,B]=useState(false)
 useEffect(()=>{fetch('/api/advisor').then(r=>r.json()).then(x=>set(x.ready)).catch(()=>{})},[])
 const context=[c.name,c.model,c.year,a.km+' '+unit,c.currency,profile(c)?'Audi USA '+profiles[profile(c)][0]:'',...plan(c,a.km,today).map(x=>[t(x.uk,x.en),x.step?x.step+' '+unit:'',x.years?x.years*12+t(' міс.',' mo'):'',x.target?'→ '+x.target:'',x.date,x.missing?t('неповні дані','incomplete'):''].filter(Boolean).join(' ')),...c.log.slice(0,20).map(x=>[x.kind===5?t('КОШТОРИС','QUOTE'):t('ЖУРНАЛ','LOG'),x.title,x.date,x.km,x.cost||'—'].join(' '))].join('\n')
 async function run(){
 B(true);reply('')
 const body=new FormData();body.append('question',(en?'English':'Українська')+'\n'+context+'\n'+q);if(file)body.append('document',file)
 try{const r=await fetch('/api/advisor',{method:'POST',headers:{'x-garage':'1'},body});if(!r.ok)throw Error();reply((await r.json()).answer)}
 catch{reply(t('Не вдалося опрацювати запит. Спробуй ще раз.','Analysis failed. Retry.'))}finally{B(false)}
 }
 return <section className="advisor"><h2><span><Sparkles size={20}/> {t('Помічник','Assistant')}</span><small>{c.name}</small></h2>
 <div className="tips"><div><CalendarDays/><b>{t('Обслуговування','Maintenance')}</b><p>{a.left===null?t('Вкажи пробіг наступного ТО в картці.','Set a service target.'):(a.left<0?t('Пробіг понад план ТО ','Overdue by '):t('За журналом до ТО залишилося ','Service due in '))+fmt(Math.abs(a.left))+' '+unit+'. '+t('Перевір поточний пробіг.','Check the odometer.')}</p></div>
 <div><Paperclip/><b>{t('Перевірка кошторису','Quote review')}</b><p>{t('Звір суму й знайди повтори.','Check totals and repeated items.')}</p><button className="sub" onClick={()=>open('check')}>{t('Вставити кошторис','Paste quote')}</button></div></div>
 <Trip {...{c,a,t,today,unit,go}}/>
 {ready?<><details><summary>{t('Що отримає OpenAI','What goes to OpenAI')}</summary><pre>{context}</pre></details><textarea maxLength={1800} placeholder={t('Що запитати в майстра?','What should I ask the mechanic?')} value={q} onChange={e=>ask(e.target.value)}/><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>pick(e.target.files[0])}/><p>{t('OpenAI отримає наведені вище дані, запитання та вибраний файл. Прибери особисті дані. До 8 МБ.','OpenAI receives the context above, question and selected file. Remove personal data. Max 8 MB.')}</p><button disabled={busy||(!q.trim()&&!file)||file?.size>8388608} className="primary" onClick={run}>{busy?'…':t('Надіслати на аналіз','Send for analysis')}</button><pre>{answer}</pre></>:<Brief {...{context,t,ask,open}} question={q}/>}</section>
}
export function Flags({rows,q,t}){
 const f=checkRows(rows,q)
 return <>{f.repeated.length>0&&<p>{t('Назви повторюються. Звір артикули','Repeated names. Check part numbers')} · {f.repeated.join(', ')}</p>}{f.unknown>0&&<p>{t('Рядків без суми','Missing amounts')} · {f.unknown}</p>}</>
}
