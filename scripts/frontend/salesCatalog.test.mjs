import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
const dir=await mkdtemp(join(tmpdir(),'sales-catalog-'));
const outfile=join(dir,'catalog.mjs');
await build({entryPoints:['src/lib/salesCatalog.ts'],bundle:true,platform:'node',format:'esm',outfile});
const { salesCatalog,pricedScripts,offerFields,quoteFor,validAmounts }=await import(pathToFileURL(outfile));
after(()=>rm(dir,{recursive:true,force:true}));
const rows=[
  {id:'s',slug:'startup',name:'Startup Package',price:'$799'},
  {id:'l',slug:'local-growth',name:'Local Growth Package',price:'$300 a month',price_note:'$0 down, 3 months to start'},
  {id:'w',slug:'standard-web',name:'Standard Web Package',price:'$2,500'},
  {id:'o',slug:'operations',name:'Operations Package',price:'$5,000'}
].map(r=>({published:true,items:['Website'],tagline:'For a local owner',...r}));
const original=salesCatalog(rows,[]);
const updated={...offerFields(original[0]),name:'Updated growth',setup:100,monthly:425,terms:'Six months.',items:['Service A']};
const setting={key:'sales_offer:local-growth',value:updated,updated_at:'revision'};
test('rep offers have real close IDs, other services are routed to the founder',()=>{
  assert.deepEqual(original.filter(o=>o.direct).map(o=>o.id),['l','s']);
  assert.equal(original.find(o=>o.slug==='standard-web').setup,2500);
  assert.equal(original.find(o=>o.slug==='local-growth').monthly,300);
  assert.equal(original.find(o=>o.slug==='full-house').custom,true);
  assert.ok(!salesCatalog([...rows,{...rows[0],id:'hidden',published:false}],[]).some(o=>o.id==='hidden'));
});
test('internal edits leave public data and prior quotes untouched',()=>{
  const quote=quoteFor(original[0]);
  const fresh=salesCatalog(rows,[setting])[0];
  assert.equal(fresh.revision,'revision');
  assert.equal(fresh.price,'$100 setup + $425 a month');
  assert.equal(rows[1].price,'$300 a month');
  assert.equal(quote.monthly,300);
  assert.deepEqual(quote.items,['Website']);
  assert.deepEqual(quoteFor(fresh).items,['Service A']);
});
test('inconsistent, missing, or negative sales amounts do not silently become valid prices',()=>{
  for(const n of [-1,NaN,Infinity,'10','',10.111]){
    assert.equal(validAmounts({setup:n,monthly:0}),false);
    assert.throws(()=>salesCatalog(rows,[{...setting,value:{...updated,setup:n}}]));
  }
  assert.throws(()=>salesCatalog(rows,[{...setting,value:{...updated,setup:0,monthly:0}}]));
});
test('guide, objections, opener and close follow the sales terms and preserve outreach placeholders',()=>{
  const rowsIn=[
    ['opener','Cold call','Hi {business}!\nIf they ask the price first:\n$300 a month with nothing down.\n\nIf someone else answers:\nask the owner'],
    ['objection','How much is it?','Live $300'],['objection','$300 a month is too much.','What is a job worth?'],
    ['objection','Do I own the website?','On the $300 plan'],['objection','Is there a contract?','three months'],
    ['offer_facts','The offer and the prices you can quote','$300'],['preview_call','Close','The close:\n$300'],
    ['voicemail','Voicemail','Hello {rep}']
  ].map(([step,name,body])=>({step,name,body,channel:'vm_script',lead_type:'no_website'}));
  const rendered=pricedScripts(rowsIn,salesCatalog(rows,[setting]));
  assert.doesNotMatch(JSON.stringify(rendered),/\$300|three months/i);
  for(const i of [0,1,4,5,6])assert.match(rendered[i].body,/\$425 a month\.?\s+Six months/);
  assert.match(rendered[0].body,/\{business\}/);
  assert.equal(rendered[7].body,rowsIn[7].body);
});
