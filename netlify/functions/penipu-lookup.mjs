import lookup from '../../lib/penipu-lookup.mjs';

// Best-effort protection per warm function instance, matching the hosted version.
const requests=new Map();
export default async function handler(request,context={}){
  const ip=context.ip;
  if(request.method==='POST'&&ip){
    const now=Date.now();
    for(const [key,value] of requests)if(now-value.start>60_000)requests.delete(key);
    let bucket=requests.get(ip);
    if(!bucket){
      if(requests.size>=2000)return limited();
      bucket={start:now,count:0};requests.set(ip,bucket);
    }
    if(++bucket.count>10)return limited();
  }
  return lookup(request,process.env);
}
function limited(){return Response.json({error:'rate_limited'},{status:429,headers:{'Cache-Control':'private, no-store','Retry-After':'60','X-Content-Type-Options':'nosniff'}});}

export const config={path:'/api/penipu-lookup'};
