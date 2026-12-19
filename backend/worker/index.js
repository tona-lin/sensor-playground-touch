const scenes=/^(home|violet[0-2]|orange[0-3]|ink[0-2]|rhythm[0-3])$/
const metrics=new Set('enter start finish activeFinish replay short medium long burst steady varied hit perfect'.split(' '))
export default {
 async fetch(req,env){
  const url=new URL(req.url)
  if(url.pathname==='/'&&['GET','HEAD'].includes(req.method))return new Response(req.method==='HEAD'?null:page,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}})
  if(url.pathname!='/counts'||req.method!=='POST')return new Response(null,{status:404})
  const reject=()=>new Response(null,{status:400})
  if(req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json'||!(Number(req.headers.get('content-length')??Infinity)<=4096))return reject()
  const rows=await req.json().catch(()=>null)
  if(!Array.isArray(rows)||!rows.length||rows.length>40)return reject()
  const statements=[]
  for(const row of rows){
   if(!Array.isArray(row)||row.length!==3)return reject()
   const [scene,metric,n]=row
   if(typeof scene!=='string'||!scenes.test(scene)||!metrics.has(metric)||!Number.isInteger(n)||n<1||n>100)return reject()
   statements.push(env.DB.prepare("INSERT INTO daily(day,scene,metric,total) VALUES(date('now','+8 hours'),?,?,?) ON CONFLICT(day,scene,metric) DO UPDATE SET total=total+excluded.total").bind(scene,metric,n))
  }
  await env.DB.batch(statements)
  return new Response(null,{status:204})
 }
}
