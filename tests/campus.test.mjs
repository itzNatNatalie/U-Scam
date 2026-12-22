import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {prototypeHtml} from '../app/prototype.ts';

const ui=await readFile(new URL('../public/campus-ui.js',import.meta.url),'utf8');
const views=await readFile(new URL('../scripts/campus-views.inline.js',import.meta.url),'utf8');
test('Campus Alerts groups related stories once and applies filters before grouping',()=>{
 const stories=[
  {id:'a',tr:'shared',cat:'phone',pl:'call',lg:'en',ar:'v1',createdAt:3,tags:[],title:'First call'},
  {id:'b',tr:'shared',cat:'phone',pl:'whatsapp',lg:'ms',ar:'v2',createdAt:2,tags:[],title:'Second call'},
  {id:'c',tr:null,cat:'job',pl:'telegram',lg:'en',ar:'v1',createdAt:1,tags:[],title:'Job offer'}
 ];
 const ctx=vm.createContext({V:{},LANG:'en',F:{q:'',tag:null,pl:'',lg:'',cat:'',ar:''},openStory:null,document:{addEventListener(){}},allStories:()=>stories,storyText:s=>({t:s.title,s:'',b:''}),storyCard:s=>`<article id="s-${s.id}">${s.title}</article>`,TRENDS:[{id:'shared',n:'Related calls',m:'Pause',d:'Same pattern',f:[],t:[]}],CATS:{phone:'Phone',job:'Job'},PLATS:{call:'Call',whatsapp:'WhatsApp',telegram:'Telegram'},LANGN:{en:'English',ms:'BM'},AREAS:{v1:'V1',v2:'V2'},TAGS:{},t:k=>k,esc:String,loc:x=>x,platName:x=>x,mascot:()=>''});
 vm.runInContext(ui,ctx);vm.runInContext(views,ctx);
 let html=ctx.V.alerts();
 assert.equal((html.match(/class="campus-alert-group"/g)||[]).length,2);
 for(const id of ['a','b','c'])assert.equal((html.match(new RegExp('id="s-'+id+'"','g'))||[]).length,1);
 ctx.F.lg='ms';html=ctx.V.alerts();
 assert.match(html,/Second call/);assert.doesNotMatch(html,/First call|Job offer/);
 assert.equal((html.match(/class="campus-alert-group"/g)||[]).length,1);
 ctx.F.lg='';ctx.F.q='nothing matches';html=ctx.V.alerts();
 assert.doesNotMatch(html,/class="campus-alert-group"/);assert.match(html,/role="status"/);
 assert.ok(prototypeHtml.includes(views.trim()),'the tested renderer must match the shipped inline renderer');
 assert.doesNotMatch(prototypeHtml,/V\.radar\s*=|V\.tea\s*=|V\.trends\s*=|id="m-explore"|class="ask" id="askBtn"/);
});

test('the optional guide offers choices and routes to help without analysing messages',()=>{
 const ctx=vm.createContext({});vm.runInContext(ui,ctx);
 for(const lang of ['en','ms','zh']){
  const start=ctx.UScamCampus.guide(lang,'');
  assert.equal((start.match(/data-guide-choice=/g)||[]).length,4);
  assert.doesNotMatch(start,/<textarea|askIn|askGo/);
  const paid=ctx.UScamCampus.guide(lang,'paid');
  assert.match(paid,/href="tel:997"/);assert.match(paid,/data-guide-target="help-bank-title"/);
  assert.match(ctx.UScamCampus.guide(lang,'account'),/data-guide-tab="1" data-guide-target="kena-password"/);
  const suspect=ctx.UScamCampus.guide(lang,'suspect');
  assert.match(suspect,/data-guide-route="check"/);assert.match(suspect,/data-guide-route="alerts"/);
  assert.match(ctx.UScamCampus.guide(lang,'unsure'),/data-guide-tab="3" data-guide-target="kena-trusted"/);
 }
});
