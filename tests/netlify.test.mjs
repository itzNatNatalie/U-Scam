import {test} from 'node:test';
import assert from 'node:assert/strict';
import handler,{config} from '../netlify/functions/penipu-lookup.mjs';

test('Netlify exposes the expected API path and limits repeated requests',async()=>{
 assert.equal(config.path,'/api/penipu-lookup');
 const url='https://example.netlify.app/api/penipu-lookup';
 assert.equal((await handler(new Request(url))).status,405);
 const oldFetch=globalThis.fetch,oldKey=process.env.PENIPUMY_KEY;
 let calls=0;
 process.env.PENIPUMY_KEY='test-key-not-a-real-secret';
 try{
  globalThis.fetch=async()=>{calls++;return Response.json({phone:'0312345678',police_report_count:0,verified_report_count:0,unverified_report_count:0,police_report_status:'live'});};
  for(let i=0;i<10;i++){
   const req=new Request(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'phone',q:'0312345678'})});
   const response=await handler(req,{ip:'198.51.100.10'});
   assert.equal(response.status,200);assert.equal((await response.json()).source,'number_lookup');
  }
  const blocked=await handler(new Request(url,{method:'POST'}),{ip:'198.51.100.10'});
  assert.equal(blocked.status,429);assert.equal(blocked.headers.get('Retry-After'),'60');assert.equal(calls,10);
 }finally{globalThis.fetch=oldFetch;if(oldKey===undefined)delete process.env.PENIPUMY_KEY;else process.env.PENIPUMY_KEY=oldKey;}
});
