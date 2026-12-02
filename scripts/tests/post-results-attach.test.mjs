import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
const A='00000000-0000-4000-8000-00000000000a',B='00000000-0000-4000-8000-00000000000b';
await db.exec(`CREATE TABLE content_placements(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),content_item_id uuid DEFAULT gen_random_uuid(),project_id uuid,channel text,status text,live_url text,platform_post_id text);
CREATE TABLE post_results(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),venue_id uuid,owner text,platform text,post_url text,content_item_id uuid,placement_id uuid,data jsonb);`);
await db.exec((await readFile('drizzle/migrations/0037_post_results_attach.sql','utf8')));
after(()=>db.close());
const key=async(p,u)=>(await db.query('SELECT hq_post_key($1,$2) k',[p,u])).rows[0].k;
async function place(brand,channel,url,status='published'){return (await db.query('INSERT INTO content_placements(project_id,channel,status,live_url) VALUES($1,$2,$3,$4) RETURNING id',[brand,channel,status,url])).rows[0].id;}
async function result(brand,platform,url,extra={}){return (await db.query('INSERT INTO post_results(venue_id,owner,platform,post_url,placement_id) VALUES($1,$2,$3,$4,$5) RETURNING *',[brand,extra.owner??'ours',platform,url,extra.placement_id??null])).rows[0];}
test('Facebook page/posts link and bare id give the same key',async()=>{
 assert.equal(await key('facebook','https://facebook.com/1473862808215268/posts/1478377967763752'),'facebook:1478377967763752');
 assert.equal(await key('facebook','https://www.facebook.com/1478377967763752'),'facebook:1478377967763752');
 assert.equal(await key('instagram','https://www.instagram.com/reel/DAbc_12-x/?igsh=1'),'instagram:DAbc_12-x');
 assert.equal(await key('facebook','https://www.facebook.com/somepage'),null);
});
test('a result attaches to its own brand post across link formats',async()=>{
 const p=await place(A,'facebook','https://facebook.com/111/posts/222');const r=await result(A,'facebook','https://www.facebook.com/222');
 assert.equal(r.placement_id,p);assert.ok(r.content_item_id);assert.equal(r.data.matched_by,'post link id');
});
test('the same id under another brand never attaches',async()=>{
 await place(B,'facebook','https://facebook.com/9/posts/333');const r=await result(A,'facebook','https://www.facebook.com/333');assert.equal(r.placement_id,null);
});
test('ambiguous, unpublished, other-owner and already-linked rows are left alone',async()=>{
 await place(A,'facebook','https://facebook.com/1/posts/444');await place(A,'facebook','https://facebook.com/2/posts/444');
 assert.equal((await result(A,'facebook','https://facebook.com/444')).placement_id,null);
 await place(A,'facebook','https://facebook.com/1/posts/555','planned');assert.equal((await result(A,'facebook','https://facebook.com/555')).placement_id,null);
 await place(A,'facebook','https://facebook.com/1/posts/666');assert.equal((await result(A,'facebook','https://facebook.com/666',{owner:'theirs'})).placement_id,null);
 const keep=await place(A,'facebook','https://facebook.com/1/posts/777');const other='00000000-0000-4000-8000-0000000000ff';
 assert.equal((await result(A,'facebook','https://facebook.com/777',{placement_id:other})).placement_id,other);void keep;
});
test('a reel id that differs from the result id is not guessed',async()=>{
 await place(A,'facebook','https://facebook.com/reel/888');assert.equal((await result(A,'facebook','https://facebook.com/999')).placement_id,null);
});
