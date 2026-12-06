import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
const BP='3561a251-f669-4d5e-a34b-6c8479e034fa', OT='00000000-0000-4000-8000-0000000000b2', EMPTY='00000000-0000-4000-8000-0000000000b3';
await db.exec(`CREATE ROLE authenticated; CREATE ROLE service_role; CREATE ROLE anon;
CREATE SCHEMA auth; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$SELECT NULL::uuid$$; CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS $$SELECT current_setting('test.role',true)$$;
CREATE TYPE app_role AS ENUM ('admin'); CREATE FUNCTION has_role(uuid,app_role) RETURNS boolean LANGUAGE sql AS $$SELECT false$$;
CREATE FUNCTION user_can_access_project(uuid) RETURNS boolean LANGUAGE sql AS $$SELECT false$$;
CREATE TABLE venues(id uuid PRIMARY KEY, name text);
CREATE TABLE brand_kits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid, archived boolean DEFAULT false);
CREATE TABLE content_items(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL, title text NOT NULL, hook text, format text, stage text NOT NULL DEFAULT 'idea', purpose_type text, idea_score int, idea_evidence jsonb, due_date date, created_by uuid, brief jsonb);
CREATE TABLE content_placements(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), content_item_id uuid, status text);
CREATE TABLE agent_handoffs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), from_agent text, to_agent text, kind text, title text, venue_id uuid, brand_ids uuid[], content_item_id uuid, fallback_agent text, due_at timestamptz, spec jsonb, status text DEFAULT 'new', claimed_at timestamptz, completed_at timestamptz, notes text, created_at timestamptz DEFAULT now());
CREATE TABLE app_config(key text PRIMARY KEY, value jsonb NOT NULL DEFAULT '{}'::jsonb);
INSERT INTO venues VALUES ('${BP}','Big Paws Club'),('${OT}','Other Brand'),('${EMPTY}','Empty Brand');
INSERT INTO brand_kits(project_id) VALUES ('${BP}'),('${OT}'),('${EMPTY}');`);
const files=(await readdir('drizzle/migrations')).filter(f=>/plan_the_week|content_slots/.test(f)).sort();
for (const f of files) await db.exec(await readFile('drizzle/migrations/'+f,'utf8'));
after(()=>db.close());
const q=async(s,p=[])=>(await db.query(s,p)).rows;
const idea=async(b,t,score=50)=>(await q(`INSERT INTO content_items(project_id,title,idea_score) VALUES($1,$2,$3) RETURNING id`,[b,t,score]))[0].id;
const today=(await q(`SELECT (now() AT TIME ZONE 'America/Los_Angeles')::date d`))[0].d;

test('starting settings: Big Paws gets video/image/text daily plus Tue/Fri blog; others get the daily post',async()=>{
  const bp=await q(`SELECT kind,per_week,days FROM content_slot_settings WHERE project_id=$1 ORDER BY kind`,[BP]);
  assert.deepEqual(bp.map(r=>r.kind),['blog','image','text','video','youtube']);
  assert.deepEqual(bp.find(r=>r.kind==='blog').days,[2,5]);
  assert.deepEqual(bp.find(r=>r.kind==='youtube').days,[6]);
  assert.deepEqual((await q(`SELECT kind FROM content_slot_settings WHERE project_id=$1 ORDER BY kind`,[OT])).map(r=>r.kind),['text','video']);
});
test('lock times: video and carousel two days before at 10 AM Pacific, others one day before',async()=>{
  const r=(await q(`SELECT hq_slot_lock_at('video','2026-12-10') v, hq_slot_lock_at('text','2026-12-10') t, hq_slot_lock_at('carousel','2026-07-10') c`))[0];
  assert.equal(r.v.toISOString(),'2026-12-08T18:00:00.000Z');
  assert.equal(r.t.toISOString(),'2026-12-09T18:00:00.000Z');
  assert.equal(r.c.toISOString(),'2026-07-08T17:00:00.000Z');
});
test('makers follow the roster rotation',async()=>{
  const r=(await q(`SELECT hq_slot_agent('date_rotation','2026-12-06') a, hq_slot_agent('date_rotation','2026-12-07') b, hq_slot_agent('picture_week','2026-12-09') c, hq_slot_agent('picture_week','2026-12-08') d, hq_slot_backup('date_rotation','other','2026-12-06') e`))[0];
  assert.deepEqual([r.a,r.b,r.c,r.d,r.e],['claude','chatgpt','claude','chatgpt','chatgpt']);
});
test('slots are created once per setting and day, two text posts a day when the setting asks',async()=>{
  await q(`SELECT hq_ensure_slots(9)`); const n1=(await q(`SELECT count(*)::int n FROM content_slots`))[0].n;
  await q(`SELECT hq_ensure_slots(9)`); assert.equal((await q(`SELECT count(*)::int n FROM content_slots`))[0].n,n1);
  await q(`UPDATE content_slot_settings SET per_week=14 WHERE project_id=$1 AND kind='text'`,[OT]); await q(`SELECT hq_ensure_slots(9)`);
  const two=await q(`SELECT post_date,count(*)::int n FROM content_slots WHERE project_id=$1 AND kind='text' GROUP BY 1 HAVING count(*)=2`,[OT]);
  assert.ok(two.length>=7);
});
async function openSlot(brand,kind){return (await q(`SELECT * FROM content_slots WHERE project_id=$1 AND kind=$2 AND state='open' AND lock_at>now() ORDER BY post_date DESC LIMIT 1`,[brand,kind]))[0];}
test('planning saves three options, creates new ideas and fills missing prompts',async()=>{
  const s=await openSlot(BP,'text'); const a=await idea(BP,'Big dog on tiny couch',80);
  const r=(await q(`SELECT hq_plan_slots($1) r`,[{agent:'claude',slots:[{brand:'Big Paws Club',post_date:s.post_date.toISOString().slice(0,10),kind:'text',options:[
    {piece_id:a,why:'size clips win',prompt:'Great Dane squeezing onto a loveseat'},{new_idea:{title:'Floppy or cropped ears?'},why:'poll'},{new_idea:{title:'Own idea three'},why:'x'},{new_idea:{title:'fourth ignored'}}]}]}]))[0].r;
  assert.equal(r.slots_saved,1); assert.equal(r.ideas_created,2); assert.equal(r.prompts_saved,1);
  const row=(await q(`SELECT * FROM content_slots WHERE id=$1`,[s.id]))[0];
  assert.equal(row.options.length,3); assert.equal(row.recommended_piece_id,a);
  assert.equal((await q(`SELECT generation_prompt->>'prompt' p FROM content_items WHERE id=$1`,[a]))[0].p,'Great Dane squeezing onto a loveseat');
});
test('planning never overwrites an owner pick and skips unknown brands',async()=>{
  const s=await openSlot(BP,'image'); const own=await idea(BP,'Owner idea');
  await q(`UPDATE content_slots SET chosen_piece_id=$2, chosen_by='owner', choice='alternative' WHERE id=$1`,[s.id,own]);
  const r=(await q(`SELECT hq_plan_slots($1) r`,[{agent:'muse',slots:[{brand:BP,post_date:s.post_date.toISOString().slice(0,10),kind:'image',options:[{new_idea:{title:'x'}}]},{brand:'Nope',post_date:'2026-12-10',kind:'text'}]}]))[0].r;
  assert.equal(r.slots_saved,0); assert.equal(r.skipped.length,2);
  assert.equal((await q(`SELECT chosen_piece_id FROM content_slots WHERE id=$1`,[s.id]))[0].chosen_piece_id,own);
});
test('prompt-only function fills empty prompts and needs overwrite to replace',async()=>{
  const a=await idea(BP,'Bank idea');
  let r=(await q(`SELECT hq_save_idea_prompts($1) r`,[{agent:'chatgpt',ideas:[{piece_id:a,prompt:'one'}]}]))[0].r; assert.equal(r.prompts_saved,1);
  r=(await q(`SELECT hq_save_idea_prompts($1) r`,[{agent:'chatgpt',ideas:[{piece_id:a,prompt:'two'}]}]))[0].r; assert.equal(r.prompts_saved,0);
  r=(await q(`SELECT hq_save_idea_prompts($1) r`,[{agent:'chatgpt',ideas:[{piece_id:a,prompt:'two',overwrite:true}]}]))[0].r; assert.equal(r.prompts_saved,1);
});
test('lock writes exactly one job per slot, auto-picks the recommendation, and no job before lock',async()=>{
  const s=await openSlot(BP,'text');
  assert.equal((await q(`SELECT count(*)::int n FROM agent_handoffs WHERE spec->>'slot_id'=$1`,[s.id]))[0].n,0);
  await q(`UPDATE content_slots SET lock_at=now()-interval '1 minute' WHERE id=$1`,[s.id]);
  await q(`SELECT hq_lock_due_slots()`); await q(`SELECT hq_lock_due_slots()`);
  const jobs=await q(`SELECT * FROM agent_handoffs WHERE spec->>'slot_id'=$1`,[s.id]); assert.equal(jobs.length,1);
  const row=(await q(`SELECT * FROM content_slots WHERE id=$1`,[s.id]))[0];
  assert.equal(row.state,'job_sent'); assert.equal(row.choice,'auto'); assert.equal(jobs[0].content_item_id,row.recommended_piece_id);
  assert.equal(jobs[0].spec.prompt,'Great Dane squeezing onto a loveseat'); assert.equal(jobs[0].to_agent,row.maker);
});
test('a slot with no options still gets a job telling the maker to use the bank',async()=>{
  const s=await openSlot(BP,'video'); await q(`UPDATE content_slots SET lock_at=now()-interval '1 minute' WHERE id=$1`,[s.id]); await q(`SELECT hq_lock_due_slots()`);
  const j=(await q(`SELECT * FROM agent_handoffs WHERE spec->>'slot_id'=$1`,[s.id]))[0];
  assert.equal(j.to_agent,'muse'); assert.equal(j.spec.pick_from_bank,true); assert.equal(j.content_item_id,null);
  const bank=await idea(BP,'used from bank'); await q(`UPDATE agent_handoffs SET content_item_id=$2 WHERE id=$1`,[j.id,bank]);
  assert.equal((await q(`SELECT chosen_piece_id FROM content_slots WHERE id=$1`,[s.id]))[0].chosen_piece_id,bank);
});
test('owner exception only when the brand has no ideas at all',async()=>{
  await q(`INSERT INTO content_slot_settings(project_id,kind,per_week) VALUES($1,'text',7) ON CONFLICT DO NOTHING`,[EMPTY]); await q(`SELECT hq_ensure_slots(9)`);
  const s=await openSlot(EMPTY,'text'); await q(`UPDATE content_slots SET lock_at=now()-interval '1 minute' WHERE id=$1`,[s.id]); await q(`SELECT hq_lock_due_slots()`);
  const row=(await q(`SELECT state,exception FROM content_slots WHERE id=$1`,[s.id]))[0];
  assert.equal(row.state,'exception'); assert.match(row.exception,/no ideas/);
});
test('blog slots feed the existing blog run and create no job',async()=>{
  const s=await openSlot(BP,'blog'); assert.ok(s); await q(`UPDATE content_slots SET lock_at=now()-interval '1 minute' WHERE id=$1`,[s.id]); await q(`SELECT hq_lock_due_slots()`);
  const row=(await q(`SELECT state,job_id FROM content_slots WHERE id=$1`,[s.id]))[0];
  assert.equal(row.state,'job_sent'); assert.equal(row.job_id,null);
  assert.equal((await q(`SELECT count(*)::int n FROM agent_handoffs WHERE spec->>'slot_id'=$1`,[s.id]))[0].n,0);
});
test('a failed slot job goes to the backup agent once',async()=>{
  const j=(await q(`SELECT * FROM agent_handoffs WHERE fallback_agent IS NOT NULL AND spec ? 'slot_id' LIMIT 1`))[0]; assert.ok(j);
  await q(`UPDATE agent_handoffs SET status='failed' WHERE id=$1`,[j.id]);
  let r=(await q(`SELECT * FROM agent_handoffs WHERE id=$1`,[j.id]))[0]; assert.equal(r.status,'new'); assert.equal(r.to_agent,j.fallback_agent);
  await q(`UPDATE agent_handoffs SET status='failed' WHERE id=$1`,[j.id]);
  r=(await q(`SELECT * FROM agent_handoffs WHERE id=$1`,[j.id]))[0]; assert.equal(r.status,'failed');
});
test('locked days cannot be changed or moved',async()=>{
  const s=(await q(`SELECT id FROM content_slots WHERE state='job_sent' LIMIT 1`))[0];
  await assert.rejects(q(`SELECT hq_choose_slot($1,NULL,'late idea')`,[s.id]));
});
test('adopts existing daily_post past idea stage, skips planning, writes no job on lock, and withdraws old post if replaced',async()=>{
  const s=(await q(`SELECT * FROM content_slots WHERE project_id=$1 AND kind='text' AND slot_no=1 AND state='open' AND lock_at>now() ORDER BY post_date DESC LIMIT 1`,[OT]))[0];
  const d=s.post_date.toISOString().slice(0,10);
  const ex=(await q(`INSERT INTO content_items(project_id,title,format,stage,purpose_type,due_date) VALUES($1,'Already made daily post','post','ready','daily_post',$2) RETURNING id`,[OT,d]))[0].id;
  await q(`INSERT INTO content_placements(content_item_id,status) VALUES($1,'scheduled')`,[ex]);
  await q(`SELECT hq_ensure_slots(9)`);
  let v=(await q(`SELECT display_state,chosen_piece_id,chosen_by FROM v_content_slots WHERE id=$1`,[s.id]))[0];
  assert.equal(v.display_state,'made'); assert.equal(v.chosen_piece_id,ex); assert.equal(v.chosen_by,'existing');
  const plan=(await q(`SELECT hq_plan_slots($1) r`,[{agent:'claude',slots:[{brand:'Other Brand',post_date:d,kind:'text',options:[{new_idea:{title:'Should skip'}}]}]}]))[0].r;
  assert.equal(plan.slots_saved,0);
  await q(`SELECT set_config('test.role','service_role',false)`);
  await q(`SELECT hq_choose_slot($1,NULL,'Owner replacement post')`,[s.id]);
  assert.equal((await q(`SELECT stage FROM content_items WHERE id=$1`,[ex]))[0].stage,'parked');
  assert.equal((await q(`SELECT status FROM content_placements WHERE content_item_id=$1`,[ex]))[0].status,'withdrawn');
});
test('attaches to existing open Agent Desk job on lock instead of creating a duplicate',async()=>{
  const s=await openSlot(OT,'video');
  const d=s.post_date.toISOString().slice(0,10);
  const p=await idea(OT,'Short video idea',90);
  await q(`UPDATE content_items SET generation_prompt=$2 WHERE id=$1`,[p,{prompt:'Film a 15s clip'}]);
  await q(`UPDATE content_slots SET recommended_piece_id=$2, lock_at=now()-interval '1 minute' WHERE id=$1`,[s.id,p]);
  const existingJob=(await q(`INSERT INTO agent_handoffs(from_agent,to_agent,kind,title,venue_id,brand_ids,status,spec) VALUES('owner','muse','task','Daily video for Other Brand',$1::uuid,ARRAY[$1::uuid],'new',$2) RETURNING id`,[OT,{post_date:d}]))[0].id;
  const res=(await q(`SELECT hq_lock_due_slots() r`))[0].r;
  assert.ok(res.attached>=1);
  const slot=(await q(`SELECT job_id,state FROM content_slots WHERE id=$1`,[s.id]))[0];
  assert.equal(slot.job_id,existingJob); assert.equal(slot.state,'job_sent');
  const job=(await q(`SELECT content_item_id,spec FROM agent_handoffs WHERE id=$1`,[existingJob]))[0];
  assert.equal(job.content_item_id,p); assert.equal(job.spec.prompt,'Film a 15s clip');
  assert.equal((await q(`SELECT count(*)::int n FROM agent_handoffs WHERE spec->>'slot_id'=$1`,[s.id]))[0].n,1);
});
test('youtube pick-by is 10 AM Pacific 5 days before post_date',async()=>{
  const r=(await q(`SELECT hq_slot_lock_at('youtube','2026-12-12') y`))[0];
  assert.equal(r.y.toISOString(),'2026-12-07T18:00:00.000Z');
});
test('youtube planner saves outline, thumbnails, tool and est_cost; keep_recommended skips youtube',async()=>{
  const s=await openSlot(BP,'youtube'); assert.ok(s);
  const d=s.post_date.toISOString().slice(0,10);
  const r=(await q(`SELECT hq_plan_slots($1) r`,[{agent:'claude',slots:[{brand:'Big Paws Club',post_date:d,kind:'youtube',options:[
    {new_idea:{title:'5 Gentle Giant Breeds Ranked'},why:'high watch time',prompt:'Narrated ranking video',outline:['Intro','5. Bernese','4. Great Dane'],thumbnails:['Giant dog on couch','Size comparison chart','Owner reaction'],tool:'Muse',est_cost:'~$2'}
  ]}]}]))[0].r;
  assert.equal(r.slots_saved,1);
  const row=(await q(`SELECT options,recommended_piece_id FROM content_slots WHERE id=$1`,[s.id]))[0];
  assert.equal(row.options[0].tool,'Muse'); assert.equal(row.options[0].est_cost,'~$2');
  assert.equal(row.options[0].outline.length,3); assert.equal(row.options[0].thumbnails.length,3);
  const gp=(await q(`SELECT generation_prompt FROM content_items WHERE id=$1`,[row.recommended_piece_id]))[0].generation_prompt;
  assert.equal(gp.tool,'Muse'); assert.equal(gp.est_cost,'~$2'); assert.equal(gp.outline.length,3); assert.equal(gp.thumbnails.length,3);
  await q(`SELECT set_config('test.role','service_role',false)`);
  await q(`SELECT hq_keep_recommended($1,$2)`,[BP,d]);
  assert.equal((await q(`SELECT chosen_by FROM content_slots WHERE id=$1`,[s.id]))[0].chosen_by,null);
});
test('youtube owner gate: untapped rolls once then expires without ever creating a job',async()=>{
  const s=await openSlot(BP,'youtube');
  const d1=s.post_date.toISOString().slice(0,10);
  await q(`UPDATE content_slots SET lock_at=now()-interval '1 minute' WHERE id=$1`,[s.id]);
  let res=(await q(`SELECT hq_lock_due_slots() r`))[0].r;
  assert.equal(res.rolled,1);
  assert.equal((await q(`SELECT state FROM content_slots WHERE id=$1`,[s.id]))[0].state,'expired');
  assert.equal((await q(`SELECT count(*)::int n FROM agent_handoffs WHERE spec->>'slot_id'=$1`,[s.id]))[0].n,0);
  const next=(await q(`SELECT * FROM content_slots WHERE project_id=$1 AND kind='youtube' AND post_date=$2::date+7`,[BP,d1]))[0];
  assert.ok(next); assert.equal(next.state,'open'); assert.equal(next.options.length,1);
  assert.ok(next.history.some(h=>h.what==='rolled_in'));
  await q(`UPDATE content_slots SET lock_at=now()-interval '1 minute' WHERE id=$1`,[next.id]);
  res=(await q(`SELECT hq_lock_due_slots() r`))[0].r;
  assert.equal(res.expired,1);
  assert.equal((await q(`SELECT state FROM content_slots WHERE id=$1`,[next.id]))[0].state,'expired');
  assert.equal((await q(`SELECT count(*)::int n FROM agent_handoffs WHERE spec->>'slot_id'=$1`,[next.id]))[0].n,0);
  const third=(await q(`SELECT * FROM content_slots WHERE project_id=$1 AND kind='youtube' AND post_date=$2::date+14`,[BP,d1]))[0];
  assert.equal(third,undefined);
});
test('youtube owner tap records spend_approved in history and on the locked job spec with hold_for_owner_review',async()=>{
  const d='2026-12-26';
  const s=(await q(`INSERT INTO content_slots(project_id,post_date,kind,slot_no,lock_at,maker) VALUES($1,$2,'youtube',1,now()+interval '2 days','muse') RETURNING *`,[BP,d]))[0];
  await q(`SELECT hq_plan_slots($1)`,[{agent:'claude',slots:[{brand:'Big Paws Club',post_date:d,kind:'youtube',options:[
    {new_idea:{title:'Owner Picked Long Video'},prompt:'Full script',outline:['Hook','Body','Outro'],thumbnails:['A','B','C'],tool:'Muse',est_cost:'~$3'}
  ]}]}]);
  const rec=(await q(`SELECT recommended_piece_id FROM content_slots WHERE id=$1`,[s.id]))[0].recommended_piece_id;
  await q(`SELECT set_config('test.role','service_role',false)`);
  const ch=(await q(`SELECT hq_choose_slot($1,$2) r`,[s.id,rec]))[0].r;
  assert.equal(ch.spend_approved.tool,'Muse'); assert.equal(ch.spend_approved.est_cost,'~$3');
  await q(`UPDATE content_slots SET lock_at=now()-interval '1 minute' WHERE id=$1`,[s.id]);
  await q(`SELECT hq_lock_due_slots()`);
  const job=(await q(`SELECT spec FROM agent_handoffs WHERE spec->>'slot_id'=$1`,[s.id]))[0];
  assert.ok(job);
  assert.equal(job.spec.spend_approved.tool,'Muse');
  assert.equal(job.spec.spend_approved.est_cost,'~$3');
  assert.equal(job.spec.hold_for_owner_review,true);
});
void today;
