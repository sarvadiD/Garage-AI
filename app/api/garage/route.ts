import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
export const dynamic="force-dynamic"
const err=(status:number)=>new Response(null,{status})
const json=(x:unknown)=>Response.json(x,{headers:{'cache-control':'private, no-store'}})
const key=(r:Request)=>new URL(r.url).searchParams.get("file")
const valid=(s:string)=>/^[a-f0-9-]{36}$/.test(s)
export async function GET(r:Request){
 const u=await getChatGPTUser(); if(!u)return err(401)
 const id=key(r)
 if(id){
 if(!valid(id))return err(400)
 const f=await env.BUCKET!.get(u.userId+"/"+id)
 if(!f)return err(404)
 return new Response(f.body,{headers:{'Content-Type':f.httpMetadata?.contentType||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'private,no-store','Content-Security-Policy':"default-src 'none'; sandbox"}})
 }
 const row=await env.DB!.prepare('SELECT rev,payload FROM garage WHERE owner=?').bind(u.userId).first<{rev:number,payload:string}>()
 return json({rev:row?.rev??0,cars:row?JSON.parse(row.payload):null})
}
export async function POST(r:Request){
 const u=await getChatGPTUser(); if(!u)return err(401)
 if(r.headers.get('x-garage')!=='1')return err(403)
 if(r.headers.get('x-start')==='1'){
 const res=await GET(r)
 if(!res.ok)return res
 const data=await res.json() as {cars:unknown[],rev:number}
 return json({...data,cars:data.cars??[]})
 }
 const id=key(r)
 if(id){
 if(!valid(id))return err(400)
 const k=u.userId+'/'+id
 if(r.headers.get('x-delete')==='1'){await env.BUCKET!.delete(k);return json(true)}
 const type=r.headers.get('content-type')||''
 if(!['image/jpeg','image/webp','image/png','application/pdf'].includes(type))return err(415)
 const bytes=await r.arrayBuffer()
 if(bytes.byteLength>8388608)return err(413)
 await env.BUCKET!.put(k,bytes,{httpMetadata:{contentType:type}})
 return json(true)
 }
 const {cars,rev}=await r.json() as {cars:any[],rev:number}
 if(!Array.isArray(cars)||!Number.isSafeInteger(rev)||cars.some(c=>!c.name||!Array.isArray(c.log)))return err(400)
 const p=JSON.stringify(cars)
 if(new TextEncoder().encode(p).length>1500000)return err(413)
 const db=env.DB!
 const res=await (rev===0?db.prepare("INSERT OR IGNORE INTO garage(owner,rev,payload) VALUES(?,1,?)").bind(u.userId,p):db.prepare("UPDATE garage SET payload=?,rev=rev+1 WHERE owner=? AND rev=?").bind(p,u.userId,rev)).run()
 return res.meta.changes===1?json({rev:rev+1}):err(409)
}
