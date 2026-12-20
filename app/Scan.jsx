'use client'
import {useEffect,useRef,useState} from 'react'
import {ScanLine} from 'lucide-react'
import {parseInvoice} from './scan.mjs'
let loading
function library(){
 if(!loading)loading=new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src='/scan/tesseract.min.js'
 script.onload=()=>resolve(window.Tesseract)
 script.onerror=()=>{loading=null;reject(Error('OCR'))}
 document.head.append(script)
 })
 return loading
}
async function raster(file){
 const image=new Image(),url=URL.createObjectURL(file)
 try{
 image.src=url
 await image.decode()
 const scale=Math.min(2,2400/Math.max(image.naturalWidth,image.naturalHeight))
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(image.naturalWidth*scale)
 canvas.height=Math.round(image.naturalHeight*scale)
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.drawImage(image,0,0,canvas.width,canvas.height)
 return canvas
 }finally{URL.revokeObjectURL(url)}
}
export function Scan({t,apply,hasText}){
 const [progress,P]=useState(null),[error,E]=useState(''),[raw,R]=useState('')
 const ref=useRef(null),fileInput=useRef()
 function cancel(){
 const job=ref.current
 if(job){ref.current=null;job.worker?.terminate();clearTimeout(job.timer)}
 }
 useEffect(()=>()=>cancel(),[])
 async function read(file){
 if(!file)return
 cancel();E('');R('')
 if(file.size>12582912){P(null);E(t('Обери фото до 12 МБ.','Choose an image under 12 MB.'));return}
 const job={}
 ref.current=job
 P(0)
 job.timer=setTimeout(()=>{if(ref.current===job){cancel();P(null);E(t('Час вичерпано. Спробуй менший знімок.','Timed out. Try a smaller image.'))}},120000)
 try{
 const canvas=await raster(file)
 const lib=await library()
 if(ref.current!==job)return
 const path=location.origin+'/scan/'
 job.worker=await lib.createWorker(['ukr','eng'],1,{
 workerPath:path+'worker.min.js',workerBlobURL:false,corePath:path+'tesseract-core-lstm.wasm.js',
 langPath:path.slice(0,-1),cacheMethod:'none',
 logger:m=>{if(ref.current===job&&m.status==='recognizing text')P(Math.max(1,Math.round(m.progress*100)))}
 })
 if(ref.current!==job){job.worker.terminate();return}
 await job.worker.setParameters({tessedit_pageseg_mode:'6'})
 const {data}=await job.worker.recognize(canvas)
 if(ref.current!==job)return
 if(!data.text.trim())throw Error('empty')
 R(data.text.trim())
 }catch{
 if(ref.current===job)E(t('Не вдалося прочитати фото. Спробуй чіткий JPG або встав текст вручну.','Could not scan. Try a clear JPG or paste the text.'))
 }finally{if(ref.current===job){cancel();P(null)}}
 }
 const parsed=parseInvoice(raw)
 return <div className="scan6">
 <input hidden ref={fileInput} type="file" accept="image/*" onChange={e=>{const f=e.target.files[0];e.target.value='';read(f)}}/>
 {progress===null?<button type="button" className="sub" onClick={()=>fileInput.current.click()}><ScanLine size={18}/>{t('Зчитати фото кошторису','Scan a quote')}</button>:<button type="button" className="sub" onClick={()=>{cancel();P(null)}}>{t('Скасувати','Cancel')}</button>}
 <small aria-live="polite">{progress!==null?(progress?t('Розпізнавання ','Reading ')+progress+'%':t('Підготовка…','Preparing…')):t('Фото обробляється в браузері. Перший запуск завантажує близько 9 МБ.','Processed in this browser. Initial download about 9 MB.')}</small>
 {error&&<small role="alert">{error}</small>}
 {raw&&<><label>{t('Перевір текст, кількість і суми','Review text, quantities and amounts')}<textarea value={raw} onChange={e=>R(e.target.value)}/></label>
 <small>{t('Позицій','Items')} · {parsed.lines.split('\n').filter(Boolean).length} · {t('Підсумок','Total')} {parsed.total||'—'}</small>
 {!!parsed.excluded.length&&<details><summary>{t('Пропущено рядків','Skipped lines')} · {parsed.excluded.length}</summary><pre>{parsed.excluded.join('\n')}</pre></details>}
 <button className="primary" type="button" disabled={!parsed.lines||parsed.lines.length>6000} onClick={()=>{apply(parsed);R('')}}>{hasText?t('Замінити введені дані','Replace current data'):t('Перенести на перевірку','Review items')}</button>
 <small>{t('Використано останнє число рядка. Звір кожну суму, валюту й підсумок з оригіналом.','Last number per line. Verify amounts, currency and total against the original.')}</small></>}
 </div>
}
