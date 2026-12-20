'use client'
import {OilParts,JobCost} from './Kit'
import {useState} from 'react'
import {BookOpen,ArrowUpRight,ChevronRight,ShoppingBag} from 'lucide-react'
import {snapshot,profiles,profile,plan,tags,tasks,matches,trip} from './service.mjs'
import {forecast,calendar,shift} from './forecast.mjs'
import {fmt} from './model'
const date=d=>d.split('-').reverse().join('.')
export function Profile({c,t,D}){
 return <label>{t('Регламент Audi USA · модельний рік','Audi USA schedule · model year')}<select value={profile(c)} onChange={e=>D({...c,serviceProfile:e.target.value})}><option value="">{t('Без регламенту','No schedule')}</option>{Object.entries(profiles).map(([k,[v]])=><option key={k} value={k}>{v}</option>)}</select></label>
}
export function Mark({c,draft,D,t}){
 if(!profile(c)||draft.kind>1)return null
 const ids=tags(c,draft)
 return <details className="marks"><summary>{t('Роботи за регламентом','Scheduled items')} · {ids.length}</summary>
 {tasks(profile(c)).map(x=><label key={x.id}><input type="checkbox" checked={ids.includes(x.id)} onChange={e=>D({...draft,services:e.target.checked?[...ids,x.id]:ids.filter(i=>i!==x.id)})}/>{t(x.uk,x.en)}</label>)}</details>
}
export function Summary({c,a,t,today,go}){
 const x=forecast(c,a.km,today).near[0]
 const hint=!x?t('Уточнити дані','Check records'):x.state==='due'?t('Час пройти ТО','Due now'):x.state==='soon'?t('Час записатися','Book now'):x.when?t('Орієнтовно ','Around ')+date(x.when):fmt(x.remaining)+' '+(c.unit==='mi'?'mi':t('км','km'))
 return <div className="carelaunch"><button onClick={()=>go(6)}><BookOpen/><span>{t('Регламент ТО','Service schedule')}<small>{hint}</small></span><ChevronRight/></button>
 <button onClick={()=>go(7)}><ShoppingBag/><span>{t('Запчастини','Parts')}<small>{t('Щітки та ціни','Wipers and prices')}</small></span><ChevronRight/></button></div>
}
function Preferences({c,a,speed,lead,t,unit,today,busy,savePrefs}){
 const [period,mode]=useState('year')
 const [annual,setAnnual]=useState(c.annual||'')
 function save(e){
 e.preventDefault()
 const data=new FormData(e.currentTarget),km=Number(data.get('km'))
 const patch={annual:Math.round(+annual),lead:Number(data.get('lead'))}
 if(km>0)Object.assign(patch,{km,readings:{...c.readings,[today]:km}})
 savePrefs(patch)
 }
 return <section className="pace">
 <small>{t('Одометр','Odometer')} {speed.base&&' · '+date(speed.base)}</small>
 <h2>{fmt(a.km)} {unit}</h2>
 {speed.daily>0?<><div className="averages"><div>{fmt(speed.monthly)}<small>{unit}{t(' на місяць',' / month')}</small></div><div>{fmt(speed.annual)}<small>{unit}{t(' на рік',' / year')}</small></div></div>
 <small>{speed.manual?t('Середній пробіг вказано вручну','Manual average'):t('Оцінка за пробігом з ','Estimated since ')+date(speed.prev[0])+' · +'+fmt(a.km-speed.prev[1])+' '+unit+' / '+speed.days+t(' дн.',' days')}</small></>:<p>{t('Для прогнозу вкажи середній пробіг або додай два показання з датами з інтервалом від 30 до 365 днів.','Set an average or log readings 30 to 365 days apart.')}</p>}
 {!speed.base&&<p>{t('Підтвердь поточний пробіг для розрахунку дат.','Confirm mileage to forecast dates.')}</p>}
 <details open={!speed.base||!speed.daily}><summary>{t('Пробіг і нагадування','Mileage and reminders')}</summary>
 <form onSubmit={save}>
 <label>{t('Показання сьогодні','Today’s reading')} · {unit}<input key={a.km} name="km" type="number" inputMode="numeric" min={a.km||1} max="9999999" defaultValue={speed.base===today?a.km:''} placeholder={String(a.km||'')} required={!speed.base}/></label>
 <label>{t('Середній пробіг','Average distance')}<select value={period} onChange={e=>mode(e.target.value)}><option value="year">{unit}{t(' на рік',' per year')}</option><option value="month">{unit}{t(' на місяць',' per month')}</option></select>
 <input type="number" min="1" max={period==='year'?1000000:83333} inputMode="numeric" placeholder={t('Автоматично за журналом','Auto from log')} value={annual===''?'':Math.round(annual/(period==='year'?1:12))} onChange={e=>setAnnual(e.target.value===''?'':+e.target.value*(period==='year'?1:12))}/></label>
 <small>{t('Залиш середній пробіг порожнім для автоматичного розрахунку.','Clear the average to use the log.')}</small>
 <label>{t('Нагадати заздалегідь','Reminder lead time')}<select name="lead" defaultValue={lead}>{[7,14,30,60].map(n=><option value={n} key={n}>{n} {t('дн.','days')}</option>)}</select></label>
 <button className="primary" disabled={busy}>{t('Зберегти','Save')}</button>
 </form></details></section>
}
export function Care({c,a,t,today,open,unit,go,busy,savePrefs}){
 const p=profile(c),{speed,lead,near,later,unknown}=forecast(c,a.km,today)
 const change=<button className="sub" onClick={()=>open('car',c)}>{t('Вибрати регламент','Select schedule')}</button>
 const pdf=p?'https://static.nhtsa.gov/odi/tsbs/2019/MC-'+profiles[p][1]+'.pdf':''
 function work(x){
 const title=t(x.uk,x.en),due=x.state==='due',soon=x.state==='soon'
 const target=x.target&&fmt(x.target)+' '+unit
 return <div key={x.id} className="service">
 <small className={x.state}>{due?t('Час пройти ТО','Due now'):soon?t('Час запланувати','Book now'):x.personal?t('Особистий план','Personal plan'):x.state==='missing'?t('Немає розрахунку','No estimate'):t('За регламентом','Service schedule')}</small>
 <b>{title}</b>
 {x.remaining!==null&&<div className="distance">{x.remaining<0?t('Понад інтервал ','Over by '):t('Залишилося ','Remaining ')}{fmt(Math.abs(x.remaining))} {unit} <small>· {t('ТО на ','at ')}{target}</small></div>}
 {x.when&&!due&&<div className="deadline">
 <div>{x.when===x.eta?t('Прогноз','Estimate'):t('Строк за датою','Due date')} <b>{date(x.when)}</b></div>
 <div>{t('Нагадати','Reminder')} <b>{x.remind<=today?t('Сьогодні','Today'):date(x.remind)}</b></div></div>}
 {due&&x.date&&x.date<=today&&<div>{t('Строк за датою','Due date')} · {date(x.date)}</div>}
 {x.missing&&<small>{!x.last?t('Немає запису про виконання','No work logged'):x.years&&!x.date?t('Дата останньої роботи невідома. Календарний строк може настати раніше.','Last date unknown. Calendar limit may come first.'):t('Уточни пробіг','Check mileage')}</small>}
 {x.last&&<button className="record" onClick={()=>open('entry',x.last)}>{t('Останній запис','Last record')} · {[x.last.km&&fmt(x.last.km)+' '+unit,x.last.date&&date(x.last.date)].filter(Boolean).join(' · ')||x.last.title} ↗</button>}
 {x.step!==undefined&&<details><summary>{t('Як розраховано','Calculation')}</summary>
 {x.personal&&<small>{t('Особистий інтервал','Personal interval')} · {fmt(c.oilCycle)} {unit}</small>}
 <small>Audi · {[x.step&&fmt(x.step)+' '+unit,x.years&&x.years*12+' '+t('міс.','mo')].filter(Boolean).join(t(' або ',' or '))}{x.step>0&&x.unit!==c.unit?' ('+fmt(x.distance)+' '+x.unit+')':''}</small>
 <small>{[x.factory||x.target?fmt(x.factory||x.target)+' '+unit:null,x.date&&date(x.date)].filter(Boolean).join(t(' або ',' or '))}</small></details>}
 {c.status===0&&(due||x.when&&x.when<=shift(today,90))&&<JobCost {...{c,x,t,go}}/>}<div className="tools4">
 {x.when&&!due&&x.when>today&&<a className="sub" href={'data:text/calendar;charset=utf-8,'+encodeURIComponent(calendar(c,x,title))} download={'Garage-'+x.id+'.ics'}>{t('До календаря','Calendar')} ↗</a>}
 {x.id==='personal'?<button className="sub" onClick={()=>open('car',c)}>{t('Змінити ціль','Edit target')}</button>:<button className="sub" onClick={()=>open('entry',{kind:0,title,date:today,km:a.km||'',cost:'',services:[x.id]})}>{t('Записати виконання','Log service')}</button>}</div>
 </div>
 }
 return <div className="care">
 <Preferences {...{c,a,t,unit,speed,lead,today,busy,savePrefs}}/>
 <section className="upcoming"><h2>{t('Найближчі роботи','Upcoming work')}</h2>
 {!near.length&&<p>{t('Вкажи ціль ТО або познач виконані роботи в журналі.','Set a target or tag work in your log.')}</p>}
 {near.map(work)}
 {!!later.length&&<details><summary>{t('Пізніше','Later')} · {later.length}</summary>{later.map(work)}</details>}
 {!!unknown.length&&<details><summary>{t('Уточнити історію','Check records')} · {unknown.length}</summary>{unknown.map(work)}</details>}
 <small>{t('Роботи на 90 днів або найближчі 5 000 км. Якщо таких немає, показано наступну. Враховано раніший із відомих строків.','Next 90 days or 3,107 mi, otherwise the closest item. Earlier known limit applies.')}</small>
 <p>{t('Нагадування видно в гаражі. Для сповіщення на телефоні імпортуй файл .ics. Якщо прогноз зміниться, заміни подію вручну.','Reminders appear here. Import the .ics for phone alerts. Replace the event if the forecast changes.')}</p>
 <button onClick={()=>go(7)}>{t('До запчастин','Browse parts')} →</button></section>
 <section className="source">{p?<details><summary>{t('Регламент Audi','Audi schedule')} · {profiles[p][0]}</summary><small>Audi of America · USA</small><h2>{profiles[p][0]}</h2>
 <p>{t('Перевір модельний рік і комплектацію. Тут основні роботи для звичайних умов. Повний перелік та винятки є в документі Audi.','Check model year and trim. Key items for normal use. See Audi for full details and exceptions.')}</p>
 <a href={pdf} target="_blank" rel="noreferrer">Audi PDF <ArrowUpRight size={16}/></a> {change}
 <p>{t('Перше мале ТО через 10 000 миль або рік із дня видачі нового авто, перше розширене через 20 000 миль або два роки. Далі кожен вид повторюється через 20 000 миль або два роки. Розширене ТО охоплює мале.','First minor service at 10,000 mi or 1 year from delivery, first standard at 20,000 mi or 2 years. Each repeats every 20,000 mi or 2 years. Standard includes minor.')}</p>
 <small>{t('Діє раніший строк. Орієнтири розраховано від останньої позначеної роботи. Звіряй їх із сервісним індикатором. Відсутність запису не означає прострочення.','Whichever comes first. Estimates below use the latest logged work. Check your service indicator. Missing records do not establish overdue service.')}</small>
 {p==='ev'&&<p>{t('Високовольтні системи обслуговує кваліфікований фахівець.','High-voltage service requires a qualified technician.')}</p>}
</details>:change}</section></div>
}
export function Compare({c,a,t,unit,today,text}){
 const hits=matches(text,plan(c,a.km,today))
 if(!hits.length)return null
 return <div className="vinbox"><b>{t('Звірка з журналом','Service history check')}</b>{hits.map(x=><small key={x.id}>{t(x.uk,x.en)} · {x.last?[x.last.km&&fmt(x.last.km)+' '+unit,x.last.date&&date(x.last.date)].filter(Boolean).join(' · ')||x.last.title:t('немає запису','no record')}{x.target?' → '+fmt(x.target)+' '+unit:''}{x.date?' · '+date(x.date):''}</small>)}<small>{t('Збіги за словами. Уточни в майстра причину повторної роботи.','Keyword matches. Ask about the reason for repeating work.')}</small></div>
}
const parts={
 q8:{name:'A621S',sku:'3397014621',size:'650 / 500',offers:[
 ['BestWiper',1255,'https://bestwiper.com.ua/ua/catalog/audi-q8-4mn-0118-/'],
 ['EXIST.UA',1299,'https://exist.ua/uk/bosch-brand/schitka-skloochysnyka-3-397-014-621-47887180/']]},
 a5:{name:'A297S',sku:'3397007297',size:'600 / 500',offers:[
 ['EXIST.UA',1311,'https://exist.ua/uk/bosch-brand/komplekt-schitok-skloochysnyka-bezkarkasnyh-bosch-aerotwin-600-500-3-397-007-297-24095315/'],
 ['Avtoex',2856,'https://avtoex.com.ua/ua/3-397-007-297-stekloochistiteli-perednie-bosch-aerotwin-audi-a4-b8-s4-a5-7892596594.html']]}
}
export function Parts({c,t,open,today,a}){
 const p=profile(c),v=parts[p]
 const [ok,confirm]=useState(false)
 if(!v)return <section><h2>{t('Підбір щіток','Wiper selection')}</h2><p>{t('Підбір доступний для Q8 2019 і A5 Coupé 2020 з вибраним регламентом США. Для цього авто перевіреного варіанта поки немає.','Currently supports the US Q8 2019 and A5 Coupe 2020 profiles. No match for this car.')}</p></section>
 return <><OilParts {...{c,t}}/><section className="parts"><h2>{t('Передні щітки','Front wipers')}<small>{c.name}</small></h2><div className="partcard"><small>Bosch Aerotwin</small><h3>{v.name}</h3><b>{v.size} {t('мм','mm')} · Push Button 16 mm</b><p>{t('Артикул','Part number')} · {v.sku}</p></div>
 <p>{t('Для авто з лівим кермом. Перед замовленням звір розміри й кріплення на авто.','For left-hand drive only. Check size and adapter before ordering.')}</p>
 <label className="fit"><input type="checkbox" checked={ok} onChange={e=>confirm(e.target.checked)}/>{p==='q8'?t('Q8 2019, форсунки на кузові, кнопка 16 мм','2019 Q8, body-mounted jets, 16 mm button'):t('A5 Coupé F53 2020, кнопка 16 мм','2020 A5 Coupe F53, 16 mm button')}</label>
 {ok&&<><p>{t('Орієнтовні ціни в українських магазинах на 20.12.2026. Перед купівлею перевір ціну, наявність і доставку.','Indicative Ukrainian listings checked 20 Dec 2026. Verify price, stock and shipping.')}</p>
 {v.offers.map(([shop,cost,url])=><a key={shop} className="offer" href={url} rel="noreferrer" target="_blank">{shop}<b>≈ {fmt(cost)} ₴</b><ArrowUpRight size={18}/></a>)}
 <button className="sub" onClick={()=>open('entry',{kind:0,date:today,km:a.km||'',title:t('Щітки Bosch ','Bosch wipers ')+v.name,note:v.sku,cost:''})}>{t('Записати фактичну покупку','Log actual purchase')}</button></>}</section></>
}
export function Trip({c,a,t,today,unit,go}){
 const [distance,change]=useState('')
 const jobs=plan(c,a.km,today)
 const {crossing,incomplete}=trip(jobs,Number(distance))
 return <div className="trip"><h2>{t('Перед поїздкою','Before a trip')}</h2>
 <label>{t('Маршрут туди й назад','Round trip distance')} · {unit}<input type="number" inputMode="numeric" min="1" value={distance} placeholder="4000" onChange={e=>change(e.target.value)}/></label>
 {Number(distance)>0&&<div>
 {a.km>0&&<p>{t('Пробіг на момент повернення','Projected odometer')} · {fmt(a.km+Number(distance))} {unit}</p>}
 {!!a.km&&a.left!==null&&<b>{a.left<=Number(distance)?t('До повернення пробіг досягне цілі ТО або вже перевищив її.','Your service target falls before your return or has passed.'):t('Запас до цілі ТО після поїздки','Distance to personal service target after trip')+' · '+fmt(a.left-Number(distance))+' '+unit}</b>}
 {jobs.length?<><p>{t('Строк уже настав або пробіг досягне межі в дорозі','Due now or during the trip by distance')} · {crossing.length}</p>{crossing.map(x=><p key={x.id}>• {t(x.uk,x.en)}</p>)}<button className="sub" onClick={()=>go(6)}>{t('Неповні дані','Incomplete records')} · {incomplete.length} →</button></>:<p>{t('Регламент не вибрано.','No profile selected.')}</p>}
 <small>{t('Розраховано за останнім пробігом і сьогоднішньою датою. Онови показання й перевір строки на дату повернення. Перед виїздом перевір шини, тиск, світло й рівні рідин.','Based on current records and today. Check dates up to your return, mileage, tires, brakes, lighting and fluids.')}</small></div>}
 </div>
}
export function Brief({context,t,ask,question,open}){
 const [saved,set]=useState(false)
 const prompt=t('Дай відповідь українською. Розглянь запитання й доданий кошторис, якщо він є. Звір із журналом і регламентом. Перевір арифметику, можливі повтори, визнач термінові роботи, запитання до майстра та відсутні дані. Відокрем факти від припущень.','Review the question and any quote against the log and service schedule. Check totals, possible duplicates, urgency, questions and missing data. Separate facts from assumptions.')+'\n'+context+'\n'+question
 return <div className="trip"><h2>{t('Аналіз у ChatGPT','Review in ChatGPT')}</h2><p>{t('Вбудований ШІ поки вимкнено. Перевір текст нижче, скопіюй його в чат і додай фото або PDF. Дані автоматично не надсилаються.','In-app AI is off. Review and copy the text into a chat with a photo or PDF. Nothing is sent automatically.')}</p>
 <textarea placeholder={t('Запитання про авто чи кошторис','Question about the car or quote')} value={question} onChange={e=>{ask(e.target.value);set(false)}}/>
 <details><summary>{t('Переглянути текст','Preview text')}</summary><pre>{prompt}</pre></details>
 <button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(prompt);set(true)}catch{set('manual')}}}>{saved==='manual'?t('Виділи текст вище вручну','Select the text above manually'):saved?t('Скопійовано','Copied'):t('Скопіювати для чату','Copy for chat')}</button>
 <button onClick={()=>open('check')}>{t('Вставити рядки кошторису','Paste quote lines')}</button></div>
}
export function CarTransfer({c,a,t}){
 const [state,set]=useState('')
 const data=()=>JSON.stringify(snapshot(c,a.km,new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)))
 async function copy(){const value=data();try{await navigator.clipboard.writeText(value);set('ok')}catch{set(value)}}
 return <details className="marks"><summary>CarPlay · {t('Дані для віджета','Widget data')}</summary>
 <p>{t('Для тестової збірки iPhone з віджетом iOS 26. Скопіюй дані та встав їх у застосунку на стоянці. Пробіг оновлюється вручну.','Requires the iPhone test build with an iOS 26 widget. Copy and paste while parked. Mileage updates manually.')}</p>
 <button className="sub" onClick={copy}>{t('Скопіювати','Copy')} · {c.name}</button>
 {state==='ok'?<p role="status">{t('Скопійовано','Copied')}</p>:state&&<textarea readOnly onFocus={e=>e.target.select()} value={state}/>}</details>
}
