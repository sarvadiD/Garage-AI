'use client'
import {Scan} from './Scan'
import {Budget} from './Budget'
import {rollOil} from './forecast.mjs'
import {CarTransfer,Profile,Mark,Summary,Care,Compare,Parts} from './Care'
import {Vin,Journey,Costs,Advisor,Flags} from './Features'
import {Route,Sparkles} from 'lucide-react'
import {useState,useEffect,useRef} from 'react'
import {Plus,CarFront,ChartPie,History,Settings2,X,Paperclip,Check,Camera,FileText,Download,Wrench,Receipt,Fuel,Shield,Wallet,Image as Pic,ChevronDown,Trash2,Calculator,Clock,LayoutDashboard,ChevronRight} from 'lucide-react'
import {calc,estimate,fmt} from './model'
const api='/api/garage',fileUrl=id=>api+'?file='+id, icons=[Wrench,Settings2,Fuel,Shield,Wallet,FileText,Pic],colors=['#5695ff','#bbde43','#fcb263','#ad9ef9','#5cd1be']
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const uid=()=>crypto.randomUUID()
async function send(url,body,headers={}){
 const r=await fetch(url,{method:'POST',headers:{'x-garage':'1',...headers},body})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
function Art({c}){return c.cover?<img className="real" src={fileUrl(c.cover)} alt={c.name}/>:<CarFront size={64} color="#87949f"/>}
export default function Garage(){
 const [cars,set]=useState(null),[rev,R]=useState(0),[index,I]=useState(0),[tab,T]=useState(0),[modal,M]=useState(''),[busy,B]=useState(false),[error,E]=useState(''),[lang,L]=useState('uk'),[draft,D]=useState({}),[filter,F]=useState(-1),[list,A]=useState(''),[q,Q]=useState(''),[preview,P]=useState(''),[confirmed,C]=useState(false)
 const en=lang==='en',t=(a,b)=>en?b:a
 const kinds=en?['Service','Repair','Fuel','Insurance','Other','Estimate','Memory']:['Обслуговування','Ремонт','Пальне','Страхування','Інше','Кошторис','Спогад']
 const tabs=en?['Overview','History','Expenses','Photos','Journey','Helper']:['Огляд','Історія','Витрати','Фото','Шлях','Допомога'],states=en?['Current','Past','Dream']:['У гаражі','У минулому','Мрія']
 const c=cars?.[index],a=c&&calc(c),unit=c?.unit==='km'?t('км','km'):'mi',money=n=>fmt(n)+' '+({UAH:'₴',USD:'$',EUR:'€',GBP:'£'}[c.currency]||c.currency)
 const msgs=()=>t('Не вдалося завантажити дані. Онови сторінку.','Unable to load data. Reload the page.')
 useEffect(()=>{let cancelled=false;const locale=localStorage.lang==='en'?'en':'uk';L(locale);localStorage.lang=locale;document.documentElement.lang=locale;send(api,'',{'x-start':'1'}).then(v=>{if(!cancelled){set(v.cars);R(v.rev)}}).catch(e=>E(e.message==='403'?'Відкрий гараж з облікового запису власника.':msgs()));return ()=>{cancelled=true}},[])
 function open(m,d={}){E('');D(d);M(m);A('');Q('');C(false)}
 function close(){if(!busy){M('');E('')}}
 function go(i){window.scrollTo(0,0);T(i);F(-1)}
 function select(i){window.scrollTo(0,0);I(i);F(-1);T(0);M('');E('')}
 async function change(fn){
 if(busy)return
 B(true);E('')
 const uploads=[]
 try{
 async function upload(f){
 if(f.size>8388608)throw Error('413')
 const id=uid();await send(fileUrl(id),f);uploads.push(id);return id
 }
 const [updated,at,removed=[]]=await fn(upload)
 const res=await send(api,JSON.stringify({cars:updated,rev}),{'content-type':'application/json'})
 set(updated);R(res.rev);I(at);M('');F(-1)
 if(removed.length)await Promise.all(removed.filter(id=>!id.startsWith("album-")).map(id=>send(fileUrl(id),'',{'x-delete':'1'}))).catch(()=>E(t('Запис видалено, але файл міг залишитися у сховищі.','Storage cleanup failed.')))
 }catch(e){if(['409','413','415','400'].includes(e.message))await Promise.allSettled(uploads.map(id=>send(fileUrl(id),'',{'x-delete':'1'})))
 E(e.message==='409'?t('Дані змінилися. Онови сторінку.','Reload to get newer changes.'):['413','415'].includes(e.message)?t('До 8 МБ. Використовуй JPG, PNG, WebP або PDF.','Max 8 MB. JPG, PNG, WebP or PDF.'):t('Не вдалося зберегти. Перевір з’єднання й онови сторінку.','Could not save. Check connection and reload.'))}finally{B(false)}
 }
 const sources={dealer:t('Автосалон','Dealership'),used:t('Вторинний ринок','Used market'),auction:t('Аукціон','Auction')}
 const origin=v=>[sources[v.purchaseSource],({'США':t('США','USA')}[v.purchasePlace]||v.purchasePlace)].filter(Boolean).join(', ')
 const people={me:t('Моє авто','My car'),wife:t('Для дружини','For my wife'),son:t('Для сина','For my son'),other:t('Інші авто','Other cars')}
 const update=(obj,removed=[])=>[cars.map((x,i)=>i===index?{...x,...obj}:x),index,removed]
 const carForm=()=>open('car',{photo:-1,status:0,unit:'km',currency:'UAH'})
 const add=(kind=0)=>open('entry',{kind,date:today(),title:'',km:'',cost:''})
 const field=(key,label,type='text',extra={})=><label>{label}<input type={type} value={draft[key]??''} onChange={e=>D({...draft,[key]:e.target.value})} {...extra}/></label>
 const pick=(key,label,items,numeric=false)=><label>{label}<select value={draft[key]} onChange={e=>D({...draft,[key]:numeric?+e.target.value:e.target.value})}>{items.map((x,i)=><option key={i} value={numeric?i:x}>{x}</option>)}</select></label>
 const calcQ=estimate(list)
 function save(e){
 e.preventDefault()
 const fd=new FormData(e.currentTarget),files=fd.getAll('files').filter(f=>f.size)
 if(modal==='car'){
 if(!draft.name?.trim())return
 if(draft.startKm!==''&&+draft.startKm>Math.max(+draft.km||0,...(draft.log||[]).filter(x=>x.kind<5).map(x=>x.km||0)))return E(t('Поточний пробіг має бути не меншим за початковий.','Current mileage must be at least the initial mileage.'))
 if(draft.vin&&cars.some(v=>v.id!==draft.id&&v.vin?.toUpperCase()===draft.vin))return E(t('Цей VIN уже є в гаражі','VIN already in garage'))
 if(draft.id&&(draft.unit!==c.unit||draft.currency!==c.currency)&&(c.km||c.log.length||c.purchasePrice||c.residual||c.startKm))return E(t('Змінити одиниці або валюту можна лише в порожній картці.','Units and currency are locked after recording data.'))
 const car={log:[],...draft,id:draft.id||uid(),km:+draft.km||0,next:+draft.next||0}
 if(car.km&&car.km!==c?.km)car.readings={...car.readings,[today()]:car.km}
 if(draft.id&&car.next!==c.next)car.oilCycle=0
 change(async()=>draft.id?update(car):[[...cars,car],cars.length]);T(0)
 }else if(modal==='entry'){
 if(!draft.title?.trim())return
 change(async upload=>{
 const row={...draft,id:draft.id||uid(),km:+draft.km||0,cost:draft.kind===6?0:+draft.cost||0}
 if(files.length)row.file=await upload(files[0])
 const log=[row,...c.log.filter(x=>x.id!==row.id)]
 return update({log,next:rollOil(c,log)},files.length&&draft.file?[draft.file]:[])
 })
 }else if(modal==='photos'&&files.length){
 if(files.length>12)return E(t('Вибери до 12 фото','Select up to 12 photos'))
 change(async upload=>{const gallery=[...(c.gallery||[])];for(const f of files)gallery.push(await upload(f));return update({gallery,cover:c.cover||gallery[0]})})
 }
 }
 function remove(){
 if(!confirmed)return C(true)
 if(modal==='car')change(async()=>[cars.filter(x=>x.id!==c.id),0,[...(c.gallery||[]),...c.log.map(x=>x.file).filter(Boolean)]])
 if(modal==='entry'){const log=c.log.filter(x=>x.id!==draft.id);change(async()=>update({log,next:rollOil(c,log)},draft.file?[draft.file]:[]))}
 if(modal==='photo')change(async()=>{const gallery=c.gallery.filter(x=>x!==preview);return update({gallery,cover:preview===c.cover?gallery[0]:c.cover},[preview])})
 }
 function rows(items){return items.length?items.map(x=>{const Icon=icons[x.kind];return <button className="line" key={x.id} onClick={()=>open('entry',x)}><span className="icon"><Icon size={19}/></span><span className="fill">{({'Опоры двигателя и тормозная жидкость':t('Опори двигуна й гальмівна рідина','Engine mounts and brake fluid'),'Моторное масло и три фильтра':t('Моторна олива й три фільтри','Engine oil and three filters'),'Помпа, рычаги, шаровая опора и антифриз':t('Помпа, важелі, кульова опора й антифриз','Water pump, arms, ball joint and coolant'),'Передние колодки Textar':t('Передні колодки Textar','Front brake pads Textar'),'Смета на запчасти ГРМ':t('Кошторис на запчастини ГРМ','Timing parts estimate')}[x.title]||x.title)}{x.file&&<Paperclip size={14}/>}<small>{[kinds[x.kind],x.date&&x.date.split('-').reverse().join('.'),x.km&&fmt(x.km)+' '+unit].filter(Boolean).join(' · ')}</small></span><b>{x.cost?money(x.cost):'—'}</b><ChevronRight size={17}/></button>}):<p>{t('Записів ще немає','No entries yet')}</p>}
 const nav=<nav>{[LayoutDashboard,History,ChartPie,Pic,Route,Sparkles].map((Icon,i)=><button key={i} className={tab===i?'active':''} onClick={()=>{window.scrollTo(0,0);T(i);F(-1)}}><Icon size={19}/>{tabs[i]}</button>)}</nav>
 const title=t('Мій гараж','My garage')
 const head=<header><div className="wrap"><strong onClick={()=>T(0)}><img src="/favicon.svg" width="36" alt=""/> Garage AI <sup>0.6</sup></strong>{c&&nav}<button onClick={()=>{const v=en?'uk':'en';L(v);localStorage.lang=v;document.documentElement.lang=v}}>{en?'UA':'EN'}</button><button title={title} onClick={()=>open('garage')}><CarFront size={21}/><span className="desktop">{title}</span></button></div></header>
 const history=c&&[...c.log].sort((x,y)=>(x.position??-1)-(y.position??-1)||y.date.localeCompare(x.date)||y.km-x.km)
 const card=c&&<section className="spend"><h2>{t('Витрати','Expenses')}<small>{t('За весь час','All time')}</small></h2><h3>{money(a.total)}</h3><div className="bar">{a.groups.map((x,i)=>x>0&&<i key={i} style={{background:colors[i],flex:x}}/>)}</div>{a.groups.map((x,i)=>x>0&&<div key={i} className="key"><i style={{background:colors[i]}}/>{kinds[i]}<b>{money(x)}</b></div>)}<p>{t('Лише записи із сумою. Кошториси не враховано.','Only priced entries. Estimates excluded.')}</p>{!tab&&<button className="sub" onClick={()=>{window.scrollTo(0,0);T(2)}}>{t('Усі витрати','View expenses')}</button>}</section>
 if(!cars)return <main className="wrap">{error||'Garage AI …'}</main>
 const modalTitles={garage:title,car:draft.id?t('Редагувати авто','Edit car'):t('Нове авто','Add vehicle'),entry:draft.id?t('Редагувати запис','Edit entry'):t('Новий запис','New entry'),photos:t('Додати фото','Upload photos'),photo:t('Фото автомобіля','Vehicle photo'),check:t('Перевірка суми','Estimate check')}
 return <>{head}<main className="wrap">
 {error&&!modal&&<p role="alert">{error}</p>}
 {!c?<section><h2>{title}</h2><button className="primary" onClick={carForm}>{t('Додати авто','Add vehicle')}</button></section>:<>
 <div className="top"><button className="chooser" onClick={()=>open('garage')}>{c.name} <ChevronDown/></button><button className="edit" aria-label={t('Редагувати авто','Edit')} onClick={()=>open('car',c)}><Settings2 size={20}/></button><button className="primary" onClick={()=>add()}><Plus size={19}/>{t('Запис','Entry')}</button></div>
 {tab===0&&<>
 <article><div className="scene">{c.cover&&<img className="backdrop" alt="" src={fileUrl(c.cover)}/>}<Art c={c}/></div><div className="detail"><span className="tag">{states[c.status]}</span><h1>{c.name}</h1><div>{c.model?.replace('S line установлен владельцем',t('S line встановив власник','S line fitted by owner')).replace('Мой первый автомобиль',t('Мій перший автомобіль','My first car'))}</div><div className="years">{c.modelYear&&<span>{t('Модельний рік','Model year')} <b>{c.modelYear}</b></span>}{origin(c)&&<span>{origin(c)}</span>}{c.year&&<span>{t('Рік випуску','Year built')} <b>{c.year}</b></span>}{c.bought&&<span>{t('Рік придбання','Purchased')} <b>{c.bought}</b></span>}</div>{c.driver&&<small>{people[c.driver]}{c.previous&&t(' · Замість ',' · Replaced ')+c.previous}</small>}<div className="reading"><div><small>{c.listingV5&&a.km===152000?t('Пробіг в оголошенні','Listed mileage'):t('Пробіг','Mileage')}</small>{a.km?fmt(a.km):'—'} <em>{unit}</em></div><button onClick={()=>open('car',c)}><small>{a.left!==null&&a.left<0?t('Термін ТО минув','Overdue'):t('Моя ціль ТО','My service target')}</small>{a.left===null?t('Вказати','Set'):fmt(Math.abs(a.left))} <em>{a.left!==null&&unit}</em></button></div></div><button className="cam" aria-label="Photos" onClick={()=>open('photos')}><Camera size={18}/></button></article>
 <div className="switches">{cars.map((v,i)=><button key={v.id} className={i===index?'current':''} onClick={()=>select(i)}>{v.cover?<img src={fileUrl(v.cover)} alt=""/>:<CarFront size={20}/>}<span>{v.name}<small>{v.bought||states[v.status]}</small></span></button>)}<button onClick={carForm}><Plus size={17}/>{t('Авто','Car')}</button></div>
 <Summary {...{c,a,t,go}} today={today()}/>
 {c.status===0&&<CarTransfer key={c.id} {...{c,a,t}}/>}
 <div className="launch"><button onClick={()=>{window.scrollTo(0,0);T(4)}}><Route/>{t('Історія родини','Family timeline')}<ChevronRight/></button><button onClick={()=>{window.scrollTo(0,0);T(5)}}><Sparkles/>{t('Помічник','Assistant')}<ChevronRight/></button></div>
 <div className="grid"><section><h2>{t('Останні записи','Recent entries')}<button className="sub" onClick={()=>T(1)}>{t('Усі','All')} ({c.log.length})</button></h2>{rows(history.slice(0,4))}</section>{card}</div>
 <div className="actions"><button onClick={()=>open('check')}><Calculator/>{t('Перевірити суму кошторису','Check estimate total')}</button><button onClick={()=>add(5)}><FileText/>{t('Зберегти кошторис','Save estimate')}</button><button onClick={()=>open('photos')}><Camera/>{t('Додати фото','Add photos')}</button></div>
 </>}
 {tab>=6&&<div className="tabs03"><button onClick={()=>go(0)}>← {tabs[0]}</button><button className={tab===6?'sub':''} onClick={()=>go(6)}>{t('Регламент','Service')}</button><button className={tab===7?'sub':''} onClick={()=>go(7)}>{t('Запчастини','Parts')}</button></div>}
 {tab===6&&<Care savePrefs={obj=>change(async()=>update(obj))} busy={busy} key={c.id} {...{c,a,t,open,unit,go}} today={today()}/>}
 {tab===7&&<Parts key={c.id} {...{c,a,t,open}} today={today()}/>}
 {tab===1&&<section><h2>{tabs[1]}<select value={filter} onChange={e=>F(+e.target.value)}><option value={-1}>{t('Усі види','All types')}</option>{kinds.map((x,i)=><option key={i} value={i}>{x}</option>)}</select></h2>{rows(history.filter(x=>filter<0||filter===x.kind))}</section>}
 {tab===2&&<><Budget {...{cars,t,busy}} today={today()} save={(id,budget)=>change(async()=>[cars.map(v=>v.id===id?{...v,budget}:v),index])} show={id=>{select(cars.findIndex(v=>v.id===id));go(6)}}/><Costs key={c.id} {...{c,t,unit,money,kinds,colors,rows}} edit={()=>open('car',c)}/></>}
 {tab===4&&<Journey {...{cars,t,people,select}} url={fileUrl}/>}
 {tab===5&&<Advisor key={c.id} {...{c,a,t,unit,open,en,go}} today={today()}/>}
 {tab===3&&<section><h2>{tabs[3]}<button className="sub" onClick={()=>open('photos')}><Plus size={16}/>{t('Додати','Upload')}</button></h2><div className="photos">{c.gallery?.map(id=><button key={id} onClick={()=>{P(id);open('photo')}}><img src={fileUrl(id)} alt={c.name}/>{c.dates?.[id]&&<time>{c.dates[id]}</time>}{id===c.cover&&<Check/>}</button>)}</div>{!c.gallery?.length&&<p>{t('Завантаж фото авто й вибери обкладинку.','Upload your photos and pick a cover.')}</p>}</section>}
 <footer>{t('Особистий гараж · ','Private garage · ')}{cars.length} {t('авто','cars')}</footer>
 </>}
 </main>
 {modal&&<div className="back" onClick={e=>{if(e.currentTarget===e.target)close()}}><div className="modal" role="dialog" aria-modal="true"><h2>{modalTitles[modal]}<button aria-label={t('Закрити','Close')} disabled={busy} onClick={close}><X/></button></h2>
 <form onSubmit={save}><fieldset disabled={busy}>
 {modal==='garage'&&<>
 {states.map((label,who)=>{
 const items=cars.map((v,i)=>({v,i})).filter(({v})=>v.status===who).sort((a,b)=>who===1?(+a.v.bought||9999)-(+b.v.bought||9999):0)
 return items.length>0&&<div key={who} className="family"><h3>{label} · {items.length}</h3>
  {items.map(({v,i})=><button type="button" key={v.id} className="line" onClick={()=>select(i)}><div className="thumb"><Art c={v}/></div><span className="fill">{v.name}<small> {people[v.driver]||states[v.status]}{v.modelYear&&t(' · Модельний рік ',' · Model year ')+v.modelYear}{origin(v)&&' · '+origin(v)}{v.year&&t(' · Випуск ',' · Built ')+v.year}{v.bought&&t(' · Придбано у ',' · Bought ')+v.bought}{v.previous&&t(' · Замість ',' · Replaced ')+v.previous}</small></span>{index===i&&<Check/>}</button>)}
 </div>
 })}
 <button type="button" className="primary" onClick={carForm}><Plus/>{t('Додати авто','Add vehicle')}</button>
 <a className="sub" download="garage.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(cars,null,2))}><Download size={16}/>{t('Експорт записів без файлів','Export records without files')}</a></>}
 {modal==='car'&&<>
 <Vin {...{draft,D,t}}/>
 <Profile c={draft} {...{D,t}}/>
 {field('name',t('Марка й модель','Make and model'),'text',{maxLength:65,required:true,placeholder:'Audi Q8'})}
 {field('model',t('Комплектація','Trim'),'text',{maxLength:100,placeholder:'3.0 TFSI'})}
 {field('modelYear',t('Модельний рік','Model year'),'number',{min:1886,max:new Date().getFullYear()+1,step:1})}
 <label>{t('Місце придбання','Purchased from')}<select value={draft.purchaseSource||''} onChange={e=>D({...draft,purchaseSource:e.target.value})}><option value="">{t('Не вказано','Unknown')}</option>{Object.entries(sources).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label>
 {field('purchasePlace',t('Місто або країна придбання','Purchase city or country'),'text',{maxLength:80})}
 {field('year',t('Рік випуску','Year built'),'number',{min:1886,max:new Date().getFullYear(),step:1})}
 {field('bought',t('Рік придбання','Purchase year'),'number',{min:1886,max:new Date().getFullYear(),step:1})}
 <label>{t('Для кого','Driver')}<select value={draft.driver||'other'} onChange={e=>D({...draft,driver:e.target.value})}>{Object.entries(people).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
 {field('previous',t('Замість якого авто','Replaced vehicle'),'text',{maxLength:65})}
 <details className="vehiclecost"><summary>{t('Вартість володіння','Ownership costs')} · {draft.currency}</summary>
 {field('purchasePrice',t('Ціна придбання','Purchase price'),'number',{min:0,step:'0.01'})}
 {field('residual',t('Поточна вартість або ціна продажу','Current value or sale price'),'number',{min:0,step:'0.01'})}
 {field('startKm',t('Пробіг на момент придбання','Initial mileage')+' · '+draft.unit,'number',{min:0})}
 <small>{t('Не дублюй ціну придбання у витратах.','Exclude purchase price from your log.')}</small></details>
 {field('plate',t('Номерний знак','License plate'),'text',{maxLength:20})}
 {pick('status',t('Володіння','Ownership'),states,true)}
 <div className="two">{pick('unit',t('Відстань','Distance'),['km','mi'])}{pick('currency',t('Валюта','Currency'),['UAH','USD','EUR','GBP'])}</div>
 {draft.id&&<small>{t('Після внесення даних одиниці й валюта фіксуються.','Units and currency are locked after recording data.')}</small>}
 <div className="two">{field('km',t('Одометр','Odometer'),'number',{min:0})}{field('next',t('Пробіг для ТО','Next service at'),'number',{min:0})}</div>
 <small>{t('Пробіг враховує найбільше показання в журналі.','Mileage includes the highest reading in the log.')}</small></>}
 {modal==='entry'&&<>
 {draft.kind===5&&<Compare {...{c,a,t,unit}} today={today()} text={[draft.title,draft.note].join(' ')}/>}
 {pick('kind',t('Тип','Type'),kinds,true)}
 <Mark {...{c,draft,D,t}}/>
 {field('title',t('Опис','Description'),'text',{required:true,maxLength:140})}
 {field('date',t('Дата','Date'),'date')}
 <div className="two">{field('km',t('Пробіг','Odometer')+' · '+unit,'number',{min:0})}{draft.kind!==6&&field('cost',(draft.kind===5?t('Кошторис','Estimate'):t('Сплачено','Paid'))+' · '+c.currency,'number',{min:0,step:'0.01'})}</div>
 <label>{t('Нотатки','Notes')}<textarea value={draft.note||''} maxLength={7000} onChange={e=>D({...draft,note:e.target.value})}/></label>
 {draft.file&&<a target="_blank" rel="noreferrer" href={fileUrl(draft.file)}>{t('Відкрити вкладення','Open attachment')}</a>}
 <label>{draft.file?t('Замінити вкладення','Replace attachment'):t('Прикріпити фото або PDF','Attach photo or PDF')} · 8 MB<input type="file" name="files" accept="image/png,image/webp,image/jpeg,application/pdf"/></label>
 {draft.kind===5&&draft.id&&<button type="button" onClick={()=>D({...draft,id:undefined,kind:1,date:today(),file:undefined,title:t('Ремонт · ','Repair · ')+draft.title})}>{t('Створити витрату з кошторису','Create expense from estimate')}</button>}</>}
 {modal==='photos'&&<label>{t('До 12 фото по 8 МБ · JPG, PNG, WebP','Up to 12 photos · 8 MB each · JPG, PNG, WebP')}<input name="files" type="file" multiple required accept="image/png,image/webp,image/jpeg"/></label>}
 {modal==='photo'&&<><img src={fileUrl(preview)} alt={c.name}/><button type="button" className="primary" onClick={()=>change(async()=>update({cover:preview}))}>{t('Зробити обкладинкою','Set cover')}</button></>}
 {modal==='check'&&<>
 <Scan t={t} hasText={!!(list||q)} apply={v=>{A(v.lines);Q(v.total)}}/>
 <label>{t('У кінці кожного рядка вкажи суму позиції. Підсумок не додавай.','One line per item, ending in its cost. Exclude the total.')}<textarea maxLength={6000} value={list} onChange={e=>A(e.target.value)} placeholder={t('Ланцюг 4885\nКришка 1804','Chain 450\nCover 120')}/></label>
 <label>{t('Сума від СТО','Quoted total')} · {c.currency}<input type="number" min="0" step=".01" value={q} onChange={e=>Q(e.target.value)}/></label>
 <Compare {...{c,a,t,unit}} today={today()} text={list}/>
 <Flags rows={calcQ.rows} q={q} t={t}/>
 {calcQ.rows.map((x,i)=><small key={i}>{x.name} · {x.amount===null?'?':money(x.amount)}</small>)}<b>{t('За рядками','Items')} · {money(calcQ.value)}</b>{q&&<b>{t('Різниця','Difference')} · {money(Math.round((+q-calcQ.value)*100)/100)}</b>}
 <button className="primary" type="button" disabled={!list.trim()||calcQ.rows.some(x=>x.amount===null)} onClick={()=>open('entry',{kind:5,title:t('Кошторис СТО','Workshop quote'),date:today(),cost:q||calcQ.value,note:list+'\nΣ '+money(calcQ.value)})}>{t('Перенести в кошторис','Use in estimate')}</button></>}
 {['entry','car','photos'].includes(modal)&&<button type="submit" className="primary">{busy?'…':t('Зберегти','Save')}</button>}
 {(draft.id||modal==='photo')&&<button type="button" className="del" onClick={remove}><Trash2 size={16}/>{confirmed?t('Підтвердити видалення','Confirm deletion'):t('Видалити','Delete')}</button>}
 {error&&<p role="alert">{error}</p>}
 </fieldset></form></div></div>}</>
}