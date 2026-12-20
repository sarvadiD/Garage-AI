// Single-user, loopback-only test adapter. Never proxy this to the Internet.
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,readFileSync} from 'node:fs'
import {extname,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {demo} from './demo.mjs'
import {decode,normalize,validVin} from '../app/metrics.mjs'
const mime={'.css':'text/css','.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.gz':'application/octet-stream'}
export function garageServer(path=':memory:'){
 const db=new DatabaseSync(path)
 db.exec('CREATE TABLE IF NOT EXISTS snapshot (id INTEGER PRIMARY KEY, rev INTEGER, data TEXT); CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, mime TEXT, data BLOB)')
 db.prepare('INSERT OR IGNORE INTO snapshot VALUES(1,0,?)').run(JSON.stringify(demo()))
 const server=createServer(async(req,res)=>{
  const send=(code,x)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(x))}
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  const host='127.0.0.1:'+req.socket.localPort
  if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host))return send(403)
  try{
   const url=new URL(req.url,'http://'+host),p=url.pathname
   const post=req.method==='POST'
   if(post&&req.headers['x-garage']!=='1')return send(403)
   if(!post&&req.method!=='GET')return send(405)
   if(p==='/api/advisor')return post?send(403):send(200,{ready:false})
   if(!p.startsWith('/api/')){
    const file=p==='/'?'/index.html':p
    if(post||!/^\/(?:scan\/)?[a-z0-9][a-z0-9.-]*$/i.test(file)||!mime[extname(file)])return send(404)
    const bytes=readFileSync(resolve('dist/demo','.'+file))
    res.writeHead(200,{'Content-Type':mime[extname(file)]});return res.end(bytes)
   }
   const id=url.searchParams.get('file')
   const chunks=[]
   let size=0
   for await(const chunk of req){
    size+=chunk.length
    if(size>(id?8388608:1500000))return send(413)
    chunks.push(chunk)
   }
   const bytes=Buffer.concat(chunks)
   if(p==='/api/vin'&&post){
    const vin=normalize(bytes.toString())
    if(!validVin(vin))return send(400)
    try{
     const v=await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/'+vin+'?format=json',{signal:AbortSignal.timeout(11000),redirect:'error'})
     if(!v.ok)return send(502)
     return send(200,{vehicle:decode(await v.json())})
    }catch{return send(502)}
   }
   if(p!=='/api/garage')return send(404)
   if(id!==null){
    if(!/^[0-9a-f-]{36}$/.test(id))return send(400)
    if(!post){
     const f=db.prepare('SELECT * FROM files WHERE id=?').get(id)
     if(!f)return send(404)
     res.writeHead(200,{'Content-Type':f.mime,'Content-Security-Policy':"default-src 'none'; sandbox"})
     return res.end(f.data)
    }
    if(req.headers['x-delete']==='1')db.prepare('DELETE FROM files WHERE id=?').run(id)
    else{
     const type=req.headers['content-type']
     if(!['image/jpeg','image/png','image/webp','application/pdf'].includes(type))return send(415)
     db.prepare('INSERT OR REPLACE INTO files VALUES(?,?,?)').run(id,type,bytes)
    }
    return send(200,true)
   }
   if(!post||req.headers['x-start']==='1'){
    const row=db.prepare('SELECT rev,data FROM snapshot WHERE id=1').get()
    return send(200,{rev:row.rev,cars:JSON.parse(row.data)})
   }
   const {cars,rev}=JSON.parse(bytes.toString())
   if(!Number.isSafeInteger(rev)||!Array.isArray(cars)||cars.some(c=>!c?.name||!Array.isArray(c.log)))return send(400)
   const result=db.prepare('UPDATE snapshot SET rev=rev+1,data=? WHERE id=1 AND rev=?').run(JSON.stringify(cars),rev)
   return result.changes?send(200,{rev:rev+1}):send(409)
  }catch(e){return send(e.code==='ENOENT'?404:e instanceof SyntaxError?400:500)}
 })
 server.once('close',()=>db.close())
 return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 mkdirSync('.garage',{recursive:true,mode:0o700})
 const port=Number(process.env.PORT||4173)
 garageServer('.garage/demo.sqlite').listen(port,'127.0.0.1',()=>console.log('Garage AI · http://127.0.0.1:'+port))
}
