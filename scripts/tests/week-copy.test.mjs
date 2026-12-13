import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dailySlots, finishedPicture, lastDecision, startCopy, blockedReason, priorityPages} from '../../src/lib/weekReview.ts';
const slot = {post_date:'2026-12-14', kind:'image', slot_no:1, state:'open', history:[], chosen_piece_id:'item', lock_at:'2026-12-13T18:00:00Z'};
const item = {id:'item', stage:'ready',updated_at:'2026-12-13T12:00:00.123456Z', brief:{daily_post:{post_status:'ready',media:[{kind:'image',drive_file_id:'photo-123456'}]}}};
const fb = {id:'a',content_item_id:'item',status:'scheduled',scheduled_for:'2026-12-15T02:00:00Z',receipt:{caption:'Which one?'}};
const idea = {piece_id:'item',title:'Old',headline:'Old headline',caption:'Caption',visual:'Scene'};
test('ten pages, one picture and no separate duplicate text day',()=>{
  assert.equal(new Set(priorityPages).size,10);
  const extra = {...slot,kind:'text',state:'exception'};
  assert.deepEqual(dailySlots([slot,extra,{...slot,kind:'video'}]),[slot]);
  assert.deepEqual(dailySlots([extra,slot]),[slot]);
  assert.deepEqual(dailySlots([{...slot,kind:'text'}]).map(s=>s.kind),['text']);
});
test('a draft resumes the right idea without displacing a confirmed pick',()=>{
  const s = {...slot,history:[
    {what:'week_pick',piece_id:'item',copy:{title:'Confirmed'}},
    {what:'week_draft',piece_id:'item',copy:{title:'Draft',headline:''}},
    {what:'week_draft',piece_id:null,copy:{title:'My own idea'}},
  ]};
  assert.equal(lastDecision(s,'item').what,'week_draft');
  assert.deepEqual(startCopy(s,idea),{title:'Draft',headline:'',caption:'Caption',visual:'Scene'});
  assert.equal(startCopy(s).title,'My own idea');
  assert.equal(s.history[0].copy.title,'Confirmed');
});
test('protected dates and cutoff are read-only',()=>{
  const at=Date.parse(slot.lock_at);
  assert.equal(blockedReason(slot,at-1),'');
  assert.ok(blockedReason(slot,at));
  assert.ok(blockedReason({...slot,history:[{what:'protected_booking'}]},at-1));
  assert.ok(blockedReason({...slot,job_status:'claimed'},at-1));
});
test('actual PT booking day overrides old item due date',()=>{
  const preview = finishedPicture(slot,{...item,due_date:'2026-12-06'},[fb]);
  assert.equal(preview.driveId,'photo-123456');
  assert.equal(preview.caption,fb.receipt.caption);
  assert.equal(preview.version,item.updated_at);
  assert.equal(finishedPicture(slot,item,[{...fb,scheduled_for:'2026-12-15T08:00:00Z'}]),null);
});
test('owner review expires when the post or caption changes',()=>{
  const s={...slot,history:[{what:'week_approve',piece_id:'item',copy:{version:item.updated_at,caption:fb.receipt.caption}}]};
  assert.equal(finishedPicture(s,item,[fb]).approved,true);
  assert.equal(finishedPicture(s,item,[{...fb,receipt:{caption:'Edited'}}]).approved,false);
  assert.equal(finishedPicture(s,{...item,updated_at:'2026-12-13T12:00:00.123457Z'},[fb]).approved,false);
});
test('duplicate, withdrawn, previously posted and partial items never invite approval',()=>{
  for(const rows of [[fb,fb],[],[{...fb,status:'withdrawn'}],[{...fb,receipt:{}}],[{...fb,live_url:'https://example.org'}]])
    assert.equal(finishedPicture(slot,item,rows),null);
  assert.equal(finishedPicture(slot,{...item,brief:{}},[fb]),null);
  assert.equal(finishedPicture(slot,{...item,stage:'idea'},[fb]),null);
  assert.equal(finishedPicture(slot,item,[fb,{...fb,status:'withdrawn'}]).id,item.id);
});

test('a custom story draft is consumed by its pick and cannot create a second copy',()=>{
  const s={...slot,options:[{piece_id:'custom',source:'owner',title:'Mine'}],history:[
    {what:'week_draft',piece_id:null,copy:{title:'First draft'}},
    {what:'week_pick',piece_id:'custom',copy:{title:'Mine'}}
  ]};
  assert.equal(lastDecision(s,null),undefined);
  assert.equal(startCopy(s,s.options[0]).title,'Mine');
});
