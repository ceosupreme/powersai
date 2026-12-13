import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
const actor='00000000-0000-4000-8000-000000000001',brand='00000000-0000-4000-8000-000000000002';
await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$SELECT (nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid$$;
CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS $$SELECT nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'role'$$;
CREATE TABLE user_roles(user_id uuid,role text); CREATE TABLE venues(id uuid PRIMARY KEY,name text);
CREATE FUNCTION has_role(u uuid,r text) RETURNS boolean LANGUAGE sql AS $$SELECT EXISTS(SELECT 1 FROM user_roles WHERE user_id=u AND role=r)$$;
CREATE FUNCTION user_can_access_project(p uuid) RETURNS boolean LANGUAGE sql AS $$SELECT has_role(auth.uid(),'admin')$$;
CREATE FUNCTION user_can_manage_brand(p uuid) RETURNS boolean LANGUAGE sql AS $$SELECT has_role(auth.uid(),'admin')$$;
CREATE TABLE content_items(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),project_id uuid,title text,purpose_type text,stage text,format text,due_date date,created_by uuid,brief jsonb,published_at timestamptz,approved_at timestamptz,quality_score int,quality_notes text,quality_fails text[] NOT NULL DEFAULT '{}');
CREATE UNIQUE INDEX idx_content_items_daily_post_unique ON content_items(project_id,due_date) WHERE purpose_type='daily_post' AND due_date IS NOT NULL;
CREATE TABLE content_placements(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),content_item_id uuid,project_id uuid,channel text CONSTRAINT content_placements_channel_check CHECK(channel IN ('instagram','facebook','other')),account_label text,status text,scheduled_for timestamptz,receipt jsonb,idempotency_key text UNIQUE,live_url text,verified_at timestamptz,created_at timestamptz DEFAULT now(),CONSTRAINT published_needs_link CHECK(status<>'published' OR (live_url IS NOT NULL AND verified_at IS NOT NULL)));
CREATE TABLE agent_handoffs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),content_item_id uuid,spec jsonb,brand_ids uuid[],result jsonb);
INSERT INTO user_roles VALUES('${actor}','admin');INSERT INTO venues VALUES('${brand}','Big Paws Club');`);
await db.exec(await readFile('drizzle/migrations/0015_drive_daily_post_mark.sql','utf8'));
await db.exec(await readFile('drizzle/migrations/0016_drive_post_platform_captions.sql','utf8'));
await db.exec(await readFile('drizzle/migrations/0027_daily_post_pieces_and_agent_upsert.sql','utf8'));
await db.exec(await readFile('drizzle/migrations/0028_daily_post_one_tap_and_undo.sql','utf8'));
await db.exec(await readFile('drizzle/migrations/0029_daily_post_quality_fails_default.sql','utf8'));
await db.exec(await readFile(process.env.P5_SQL||'drizzle/migrations/0038_daily_post_status_follows_placements.sql','utf8'));
await db.exec(await readFile('scripts/sql/daily-post-placement-identity.sql','utf8'));
after(()=>db.close());
async function role(value){await db.query("SELECT set_config('request.jwt.claims',$1,false)",[JSON.stringify({role:value,sub:actor})]);}
async function up(p){await role('service_role');return (await db.query('SELECT hq_upsert_daily_post($1) r',[JSON.stringify({brand_id:brand,post_date:'2099-01-01',title:'Fixture topic',...p})])).rows[0].r;}
test('create/update main and second piece are independent with exact placement keys',async()=>{
 const a=await up({placements:[{channel:'facebook',caption:'Main'}]});assert.equal(a.created,true);
 const b=await up({piece:'graphic',placements:[{channel:'facebook',caption:'Graphic'}]});assert.equal(b.created,true);assert.notEqual(a.content_item_id,b.content_item_id);
 assert.equal((await up({title:'Updated topic'})).content_item_id,a.content_item_id);
 const keys=(await db.query('SELECT idempotency_key FROM content_placements ORDER BY idempotency_key')).rows.map(r=>r.idempotency_key);
 assert.deepEqual(keys,[`daily:${brand}:2099-01-01:facebook`,`daily:${brand}:2099-01-01:graphic:facebook`]);
});
test('absent scores/media stay saved, explicit null clears, and post status clears old waiting details',async()=>{
 await up({quality_score:87,quality_notes:'Actual reason',quality_fails:['Fix'],media:[{drive_file_id:'file',kind:'image'}],post_status:'waiting_on_owner',waiting_reason:'missing_logo',waiting_detail:'Missing logo',almost_ready_detail:'Old'});
 await up({post_status:'ready'});
 let c=(await db.query("SELECT * FROM content_items WHERE coalesce(brief->'daily_post'->>'piece','main')='main'")).rows[0];assert.equal(c.quality_score,87);assert.equal(c.brief.daily_post.media.length,1);assert.equal(c.brief.daily_post.waiting_detail,null);assert.equal(c.brief.daily_post.almost_ready_detail,null);
 await up({quality_notes:null,media:null});c=(await db.query('SELECT * FROM content_items WHERE id=$1',[c.id])).rows[0];assert.equal(c.quality_notes,null);assert.equal(c.brief.daily_post.media,null);assert.equal(c.quality_score,87);
 await up({quality_fails:null});assert.deepEqual((await db.query('SELECT quality_fails FROM content_items WHERE id=$1',[c.id])).rows[0].quality_fails,[]);
});
test('published needs a live link; published placements are never rewritten',async()=>{
 await assert.rejects(up({piece:'invalid',placements:[{channel:'threads',status:'published'}]}),/live_url/);
 const x=await up({piece:'verified',placements:[{channel:'threads',status:'published',live_url:'https://example.com/thread',caption:'Original'}]});
 await up({piece:'verified',placements:[{channel:'threads',status:'planned',caption:'Changed',live_url:null}]});
 const p=(await db.query('SELECT * FROM content_placements WHERE id=$1',[x.placements[0].id])).rows[0];assert.equal(p.receipt.caption,'Original');assert.equal(p.status,'published');assert.equal(p.live_url,'https://example.com/thread');assert.equal(p.receipt.verified_by,'agent');assert.ok(p.verified_at);
});
test('one-tap no-link marking counts as posted and Undo restores status, receipt and mailbox',async()=>{
 const x=await up({piece:'undo',post_status:'ready',placements:[{channel:'facebook',status:'scheduled',scheduled_for:'2099-01-01T12:30:00-08:00',caption:'Keep'}]});
 await db.query('INSERT INTO agent_handoffs(content_item_id,spec,brand_ids,result) VALUES($1,$2,$3,$4)',[x.content_item_id,JSON.stringify({type:'social_post',post_date:'2099-01-01',piece:'undo'}),[brand],'{}']);
 await role('authenticated');const result=(await db.query('SELECT hq_mark_daily_post_posted($1,null,null) r',[x.placements[0].id])).rows[0].r;assert.equal(result.all_posted,true);assert.ok(result.undo_at);
 const c=(await db.query('SELECT * FROM content_items WHERE id=$1',[x.content_item_id])).rows[0];assert.equal(c.brief.daily_post.post_status,'posted');assert.ok(c.published_at);
 let p=(await db.query('SELECT * FROM content_placements WHERE id=$1',[x.placements[0].id])).rows[0];assert.equal(p.status,'scheduled');assert.equal(p.live_url,null);assert.ok(p.receipt.posted_no_link_by);
 assert.equal((await db.query('SELECT result FROM agent_handoffs WHERE content_item_id=$1',[x.content_item_id])).rows[0].result.posted_no_link.length,1);
 await db.query('SELECT hq_undo_daily_post($1,$2)',[p.id,result.undo_at]);p=(await db.query('SELECT * FROM content_placements WHERE id=$1',[p.id])).rows[0];assert.equal(p.status,'scheduled');assert.deepEqual(p.receipt,{caption:'Keep'});
 assert.equal((await db.query('SELECT brief FROM content_items WHERE id=$1',[x.content_item_id])).rows[0].brief.daily_post.post_status,'ready');assert.equal((await db.query('SELECT result FROM agent_handoffs WHERE content_item_id=$1',[x.content_item_id])).rows[0].result.posted_no_link.length,0);
});
test('nightly live link preserves human posting receipts and completes verification; Undo cannot overwrite it',async()=>{
 const x=await up({piece:'fill',post_status:'ready',placements:[{channel:'facebook',caption:'First'}]});await role('authenticated');
 const result=(await db.query('SELECT hq_mark_daily_post_posted($1,null,null) r',[x.placements[0].id])).rows[0].r;
 await up({piece:'fill',placements:[{channel:'facebook',live_url:'https://example.com/filled',first_comment:'First comment'}]});
 const p=(await db.query('SELECT * FROM content_placements WHERE id=$1',[x.placements[0].id])).rows[0];assert.equal(p.status,'published');assert.equal(p.receipt.posted_no_link_at,result.undo_at);assert.equal(p.receipt.posted_no_link_by,actor);assert.equal(p.receipt.first_comment,'First comment');assert.equal(p.receipt.verified_by,'agent');
 await role('authenticated');await assert.rejects(db.query('SELECT hq_undo_daily_post($1,$2)',[p.id,result.undo_at]),/cannot be undone/);
});
test('ordinary signed-in users cannot execute the agent writer even if admin',async()=>{
 await role('authenticated');await assert.rejects(db.query('SELECT hq_upsert_daily_post($1)',[JSON.stringify({brand_id:brand,post_date:'2099-01-01',title:'Forbidden'})]),/service role/);
 await db.exec('SET ROLE authenticated');await assert.rejects(db.query("SELECT hq_upsert_daily_post('{}')"),/permission denied/);await db.exec('RESET ROLE');
});
test('Drive-only marking remains main and does not reuse the second piece',async()=>{
 await role('service_role');const result=(await db.query('SELECT hq_mark_drive_daily_post_posted($1,$2,$3,$4,$5,$6,null,null) r',[actor,brand,'2099-01-01','checked-folder','{"caption":"Threads","captions":[]}','threads'])).rows[0].r;
 const c=(await db.query('SELECT brief FROM content_items WHERE id=$1',[result.content_item_id])).rows[0];assert.equal(c.brief.daily_post.piece,'main');assert.notEqual(result.content_item_id,(await up({piece:'graphic'})).content_item_id);
});
const statusOf=async id=>(await db.query('SELECT brief FROM content_items WHERE id=$1',[id])).rows[0].brief.daily_post.post_status;
test('case A: posted with a live link on one destination saves as partly posted, no error',async()=>{
 const x=await up({piece:'caseA',post_status:'posted',placements:[{channel:'facebook',status:'published',live_url:'https://example.com/fb'},{channel:'instagram'},{channel:'other'}]});
 assert.equal(await statusOf(x.content_item_id),'partly_posted');
 const open=(await db.query("SELECT count(*)::int n FROM content_placements WHERE content_item_id=$1 AND receipt->>'posted_no_link_at' IS NOT NULL",[x.content_item_id])).rows[0].n;assert.equal(open,0);
 await up({piece:'caseA',placements:[{channel:'instagram',status:'published',live_url:'https://example.com/ig'},{channel:'other',status:'published',live_url:'https://example.com/o'}]});
 assert.equal(await statusOf(x.content_item_id),'posted');
});
test('case B: posted with no links anywhere means a person posted every destination',async()=>{
 const x=await up({piece:'caseB',post_status:'ready',placements:[{channel:'facebook'},{channel:'instagram'}]});
 await up({piece:'caseB',post_status:'posted'});
 assert.equal(await statusOf(x.content_item_id),'posted');
 const r=(await db.query('SELECT receipt FROM content_placements WHERE content_item_id=$1',[x.content_item_id])).rows;assert.ok(r.every(p=>p.receipt.posted_no_link_source==='drive_done'));
});
test('explicit posted_by_person marks open destinations even when one already has a link',async()=>{
 const x=await up({piece:'caseB2',post_status:'posted',placements:[{channel:'facebook',status:'published',live_url:'https://example.com/fb2'},{channel:'instagram'}]});
 assert.equal(await statusOf(x.content_item_id),'partly_posted');
 await up({piece:'caseB2',posted_by_person:true});assert.equal(await statusOf(x.content_item_id),'posted');
 await assert.rejects(up({piece:'caseB2',posted_by_person:'yes'}),/posted_by_person/);
});
test('a placement a person marked posted without a link still counts as done',async()=>{
 const x=await up({piece:'mixed',post_status:'ready',placements:[{channel:'facebook'},{channel:'instagram'}]});
 await role('authenticated');await db.query('SELECT hq_mark_daily_post_posted($1,null,null)',[x.placements[0].id]);
 assert.equal(await statusOf(x.content_item_id),'partly_posted');
 await db.query('SELECT hq_mark_daily_post_posted($1,null,null)',[x.placements[1].id]);assert.equal(await statusOf(x.content_item_id),'posted');
});

const placement = async id => (await db.query('SELECT * FROM content_placements WHERE id=$1', [id])).rows[0];
const facebook = (piece, overrides = {}) => up({piece, placements:[{channel:'facebook', ...overrides}]});
const addAccount = async (item, label) => (await db.query(
  `INSERT INTO content_placements(content_item_id,project_id,channel,account_label,status,receipt)
   VALUES($1,$2,'facebook',$3,'planned','{"caption":"Second account"}') RETURNING id`,
  [item, brand, label],
)).rows[0].id;

test('two pages on one channel require an exact match and never fall back to the oldest row', async () => {
  const original = await facebook('two-pages', {account_label:'Primary',caption:'First account'});
  const a = original.placements[0].id;
  const b = await addAccount(original.content_item_id, 'Satellite');
  await assert.rejects(facebook('two-pages', {caption:'Ambiguous'}), /Multiple placements/);
  await assert.rejects(facebook('two-pages', {account_label:'Different page'}), /No active placement/);
  await assert.rejects(facebook('two-pages', {placement_id:b, account_label:'Primary'}), /No active placement/);
  const exact = await facebook('two-pages', {account_label:' Satellite ',caption:'Revised'});
  assert.equal(exact.placements[0].id,b);
  await facebook('two-pages', {placement_id:b,account_label:null,notes:'Still satellite'});
  assert.equal((await placement(a)).receipt.caption,'First account');
  const last = await placement(b);
  assert.equal(last.account_label,'Satellite');
  assert.deepEqual(last.receipt,{caption:'Revised',notes:'Still satellite'});
});

test('duplicate labels require a placement id, scoped to the correct item, channel and brand',async()=>{
  const first = await facebook('same-name', {account_label:'Page'});
  const a = first.placements[0].id;
  const b = await addAccount(first.content_item_id,'Page');
  await assert.rejects(facebook('same-name',{account_label:'Page'}),/Multiple placements/);
  await assert.rejects(facebook('same-name',{id:a,placement_id:b}),/Conflicting/);
  await assert.rejects(facebook('wrong-item',{placement_id:b}),/No active placement/);
  await assert.rejects(up({piece:'same-name',placements:[{channel:'instagram',placement_id:a}]}),/No active placement/);
  await facebook('same-name',{placement_id:b,caption:'Right destination'});
  assert.equal((await placement(b)).receipt.caption,'Right destination');
  await db.query('UPDATE content_placements SET project_id=$1 WHERE id=$2',[actor,b]);
  await assert.rejects(facebook('same-name',{placement_id:b}),/No active placement/);
});

test('withdrawals stay withdrawn and a failed second destination rolls back the whole edit',async()=>{
  const r = await up({piece:'withdraw',placements:[{channel:'instagram',caption:'Before'},{channel:'facebook'}]});
  const [ig,fb]=r.placements.map(x=>x.id);
  await db.query("UPDATE content_placements SET status='withdrawn' WHERE id=$1",[fb]);
  await assert.rejects(up({piece:'withdraw',title:'Never saved',placements:[
    {channel:'instagram',caption:'After'}, {channel:'facebook',placement_id:fb,status:'scheduled'}
  ]}),/No active placement/);
  await assert.rejects(facebook('withdraw'),/No active placement/);
  assert.equal((await placement(ig)).receipt.caption,'Before');
  assert.equal((await placement(fb)).status,'withdrawn');
  const row = (await db.query('SELECT title FROM content_items WHERE id=$1',[r.content_item_id])).rows[0];
  assert.equal(row.title,'Fixture topic');
});

test('scheduled retry preserves the booking, media and receipt, then accepts proof without rewriting the copy', async()=>{
  const r=await facebook('booked',{account_label:'Page',status:'scheduled',scheduled_for:'2099-01-01T18:00:00Z',caption:'Approved'});
  const id=r.placements[0].id;
  await db.query(`UPDATE content_placements SET receipt=receipt||'{"metricool_post_id":"123","media":"original"}'::jsonb WHERE id=$1`,[id]);
  const before=await placement(id);
  const retried=await facebook('booked',{placement_id:id,status:'planned',caption:'Replacement',scheduled_for:null});
  assert.equal(retried.placements[0].status,'scheduled');
  assert.deepEqual(await placement(id),before);
  await facebook('booked',{placement_id:id,status:'published',live_url:'https://example.com/verified',caption:'Replacement',scheduled_for:null});
  const posted=await placement(id);
  assert.equal(posted.status,'published');
  assert.deepEqual(posted.scheduled_for,before.scheduled_for);
  assert.deepEqual(posted.receipt,{...before.receipt,verified_by:'agent'});
});

test('a stale draft cannot replace human-marked copy or undo the mark, late proof still works', async()=>{
  const r=await facebook('human',{caption:'Posted text'});
  const id=r.placements[0].id;
  await up({piece:'human',posted_by_person:true});
  const before=await placement(id);
  assert.ok(before.receipt.posted_no_link_at);
  await facebook('human',{status:'scheduled',caption:'Old draft'});
  assert.deepEqual(await placement(id),before);
  await facebook('human',{live_url:'https://example.com/human',caption:'Wrong',first_comment:'Added later'});
  const after=await placement(id);
  assert.equal(after.status,'published');
  assert.deepEqual(after.receipt,{...before.receipt,first_comment:'Added later',verified_by:'agent'});
});

test('a planned row with a scheduler receipt or reserve flag stays protected until reconciliation', async()=>{
  for (const [piece, receipt] of [['booked-pending',{booking_id:'abc'}],['banked',{reserve:true}]]) {
    const r=await facebook(piece,{caption:'Keep this'});
    const id=r.placements[0].id;
    await db.query('UPDATE content_placements SET receipt=receipt||$1::jsonb WHERE id=$2',[JSON.stringify(receipt),id]);
    const before=await placement(id);
    await facebook(piece,{placement_id:id,status:'scheduled',caption:'Another draft',scheduled_for:'2099-02-01T01:00:00Z'});
    assert.deepEqual(await placement(id),before);
  }
});

test('a booked or posted page protects the shared title and files even on a retry for a different page',async()=>{
  for (const state of ['scheduled','published','human','booking-receipt']) {
    const piece='shared-'+state;
    const original = {
      piece,title:'Approved post',format:'post',media:[{kind:'image',drive_file_id:'approved'}],
      drive_folder_url:'https://example.com/folder',post_this_doc_url:'https://example.com/document',
    };
    const fb = state==='scheduled' ? {status:'scheduled',scheduled_for:'2099-01-02T10:00:00Z'}
      : state==='published' ? {status:'published',live_url:'https://example.com/posted'} : {};
    const r=await up({...original,placements:[{channel:'facebook',...fb},{channel:'instagram',caption:'Draft'}]});
    const [first,second]=r.placements.map(p=>p.id);
    if (state==='human') {
      await role('authenticated');
      await db.query('SELECT hq_mark_daily_post_posted($1,null,null)',[first]);
    }
    if (state==='booking-receipt') {
      await db.query(`UPDATE content_placements SET receipt=receipt||'{"booking_id":"abc"}'::jsonb WHERE id=$1`,[first]);
    }
    const before=await placement(first);
    await up({piece,title:'Stale title',format:'short',media:null,drive_folder_url:null,
      post_this_doc_url:'https://example.com/wrong',placements:[{channel:'instagram',caption:'Updated draft'}]});
    await up({piece,title:'Stale title',media:[{kind:'video',drive_file_id:'different'}]});
    const item=(await db.query('SELECT * FROM content_items WHERE id=$1',[r.content_item_id])).rows[0];
    assert.equal(item.title,original.title);
    assert.equal(item.format,original.format);
    for (const key of ['media','drive_folder_url','post_this_doc_url']) {
      assert.deepEqual(item.brief.daily_post[key],original[key]);
    }
    assert.deepEqual(await placement(first),before);
    assert.equal((await placement(second)).receipt.caption,'Updated draft');
  }
});

test('a draft can still be revised when it is scheduled for the first time',async()=>{
  const piece='first-schedule';
  const r=await up({piece,title:'Draft',format:'post',media:[{kind:'image',drive_file_id:'draft'}],
    placements:[{channel:'facebook',caption:'Draft'}]});
  const media=[{kind:'video',drive_file_id:'final'}];
  await up({piece,title:'Final title',format:'short',media,placements:[
    {channel:'facebook',status:'scheduled',scheduled_for:'2099-01-02T10:00:00Z',caption:'Final'}]});
  const item=(await db.query('SELECT * FROM content_items WHERE id=$1',[r.content_item_id])).rows[0];
  assert.equal(item.title,'Final title');
  assert.equal(item.format,'short');
  assert.deepEqual(item.brief.daily_post.media,media);
  assert.equal((await placement(r.placements[0].id)).receipt.caption,'Final');
});
