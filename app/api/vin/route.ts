import {getChatGPTUser} from '../../chatgpt-auth'
import {validVin,normalize,decode} from '../../metrics.mjs'
export async function POST(r:Request){
 if(!await getChatGPTUser()||r.headers.get('x-garage')!=='1')return new Response(null,{status:403})
 const vin=normalize((await r.text()).slice(0,50))
 if(!validVin(vin))return new Response(null,{status:400})
 try{
 const res=await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/'+vin+'?format=json',{signal:AbortSignal.timeout(11000),redirect:'error'})
 if(!res.ok)throw Error()
 return Response.json({vehicle:decode(await res.json())},{headers:{'cache-control':'no-store'}})
 }catch{return new Response(null,{status:502})}
}
