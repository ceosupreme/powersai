import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const patch = await readFile(new URL('../sql/20261213_week_review.sql', import.meta.url), 'utf8');
const sql = patch.split('-- Legacy pickers.')[0];
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
const [admin, brand, slot, prior, idea, booking, job] = [1, 2, 3, 4, 5, 6, 7].map(id);
const version = '2026-01-01T10:00:00.001123Z';
const caption = 'Exact caption';
const pick = {title: 'Owner rewrite', headline: 'A different headline'};

test('static guard: only slot updates and custom idea inserts are allowed', () => {
  assert.deepEqual(sql.match(/\bupdate\s+public\.\w+/gi), ['update public.content_slots']);
  assert.deepEqual(sql.match(/\binsert\s+into\s+public\.\w+/gi), ['insert into public.content_items']);
  assert.doesNotMatch(sql, /\b(delete|truncate|merge|execute\s+format)\b/i);
  assert.match(sql, /from public, anon, service_role/);
  assert.match(sql, /to authenticated;/);
  assert.match(sql, /from public.content_slots where id=_slot for update/);
});

test('owner decisions in an isolated Postgres database', async t => {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role anon; create role authenticated; create role service_role; create schema auth;
    create function auth.uid() returns uuid language sql as $$select '${admin}'::uuid$$;
    create function has_role(uuid,text) returns boolean language sql as
      $$select $1=auth.uid() and $2='admin' and current_setting('test.admin',true)='yes'$$;
    create function hq_slot_lock_at(text,date) returns timestamptz language sql as
      $$select (($2-1)+time '10:00') at time zone 'America/Los_Angeles'$$;
    create function hq_slot_can_edit(uuid) returns boolean language sql as $$select true$$;
    create table venues(id uuid,is_active boolean,focus_status text);
    create table brand_kits(project_id uuid,archived boolean,content_mode text);
    create table content_slot_settings(project_id uuid,kind text,per_week int,days int[]);
    create table content_slots(id uuid,project_id uuid,post_date date,kind text,slot_no int,lock_at timestamptz,
      state text,options jsonb,recommended_piece_id uuid,chosen_piece_id uuid,choice text,chosen_by text,
      job_id uuid,history jsonb,updated_at timestamptz,locked_at timestamptz,chosen_at timestamptz,exception text);
    create table content_items(id uuid default gen_random_uuid(),project_id uuid,stage text,format text,due_date date,brief jsonb,
      updated_at timestamptz,published_at timestamptz,scheduled_at timestamptz,title text,hook text,created_by uuid);
    create table content_placements(id uuid,content_item_id uuid,project_id uuid,channel text,status text,
      scheduled_for timestamptz,receipt jsonb,live_url text,platform_post_id text);
    create table agent_handoffs(id uuid,content_item_id uuid,spec jsonb,status text,kind text,
      venue_id uuid,brand_ids uuid[],title text);
    insert into venues values ('${brand}',true,'active');
    insert into brand_kits values ('${brand}',false,'growth');
    insert into content_slot_settings values ('${brand}','image',7,'{1,2,3,4,5,6,7}');
    insert into content_slots
      select '${slot}','${brand}',d,'image',1,hq_slot_lock_at('image',d),'job_sent',
             '[{"piece_id":"${idea}"}]',null,'${prior}','existing','muse','${job}','[]','${version}',now()
      from (select (now() at time zone 'America/Los_Angeles')::date+3 d) dates;
    insert into content_items select '${prior}','${brand}','ready','post',post_date-3,
      '{"daily_post":{"post_status":"scheduled","media":[{"kind":"image","drive_file_id":"picture_1234567"}]}}',
      '${version}' from content_slots;
    insert into content_items values ('${idea}','${brand}','idea','post',null,'{}','${version}');
    insert into content_placements select '${booking}','${prior}','${brand}','facebook','scheduled',
      (post_date + time '23:59') at time zone 'America/Los_Angeles','{"caption":"${caption}"}' from content_slots;
    insert into agent_handoffs values ('${job}','${prior}','{}','done','task');
    ${patch}
  `);
  const save = async (action, piece, copy, expected = version) =>
    (await db.query('select hq_week_review($1,$2,$3,$4,$5) r',
      [slot, expected, action, piece, JSON.stringify(copy)])).rows[0].r;
  const row = async () => (await db.query('select * from content_slots')).rows[0];
  const blocked = async (setup, fn, pattern) => {
    await db.exec('begin; ' + setup);
    try { await assert.rejects(fn, pattern); } finally { await db.exec('rollback'); }
  };
  const choose = () => save('pick', idea, pick);
  const approve = () => save('approve', prior, {version, caption});
  await t.test('rejects unauthorized and stale requests, missing fields and wrong ideas', async () => {
    await assert.rejects(choose, /Admin only/);
    await db.exec("set test.admin = 'yes'");
    await assert.rejects(() => save('pick', idea, pick, '2026-01-01T10:00:00.001Z'), /Plan changed/);
    for (const copy of [{}, {title:' '}, {title:3}, {title:'ok', author:'me'}, {headline:'only'}]) {
      await assert.rejects(() => save('pick', idea, copy), /Invalid|Missing/);
    }
    await assert.rejects(() => save('pick', prior, pick), /available picture idea/);
    await blocked("update content_items set project_id=gen_random_uuid()", choose, /Unavailable picture/);
    assert.deepEqual((await row()).history, []);
  });
  await t.test('rejects protected dates, parked brands, active work and unconfirmed bookings', async () => {
    for (const event of ['protected_booking','observed_booking']) {
      await blocked(`update content_slots set history='[{"what":"${event}"}]'`, choose, /Unavailable daily/);
    }
    await blocked("update brand_kits set content_mode='parked'", choose, /Unavailable daily/);
    await blocked("update content_slots set lock_at=now()", choose, /date is closed/);
    await blocked("update content_slots set state='open'", choose, /Confirm the existing/);
    await blocked("update content_slots set post_date=post_date+8, state='open', locked_at=null", choose, /date is closed/);
    await blocked("update agent_handoffs set status='active'", choose, /in progress/);
    await blocked("delete from content_placements", choose, /Confirm the existing/);
    await blocked("insert into content_placements select * from content_placements", choose, /Multiple pictures/);
  });
  await t.test('rejects stale captions, wrong dates, incomplete or ambiguous previews', async () => {
    await assert.rejects(() => save('approve', prior, {version, caption:'edit'}), /Verify/);
    await assert.rejects(() => save('approve', prior, {version:'2026-01-01', caption}), /Refresh/);
    await blocked("update content_items set brief='{}'", approve, /Refresh/);
    await blocked("update content_items set brief=brief #- '{daily_post,media}'", approve, /Verify/);
    await blocked("update content_placements set scheduled_for=scheduled_for+interval '1 day'", approve, /Verify/);
    await blocked(`insert into content_placements select gen_random_uuid(),content_item_id,project_id,
      channel,'planned',null,receipt,null from content_placements`, approve, /Confirm the existing|one Facebook/);
  });
  await t.test('Pinterest alone does not block the day, but another active Facebook job still blocks it', async () => {
    const pin = `insert into agent_handoffs select gen_random_uuid(), null,
      jsonb_build_object('format','pin','platforms',array['pinterest'],'post_date',post_date),
      'claimed','task',project_id from content_slots;`;
    await db.exec('begin; ' + pin);
    try { assert.equal((await choose()).piece_id, idea); } finally { await db.exec('rollback'); }
    await blocked(pin + `insert into agent_handoffs select gen_random_uuid(), null,
      jsonb_build_object('format','post','post_date',post_date),'new','task',project_id from content_slots;`,
      choose, /in progress/);
    await blocked(pin + `update agent_handoffs set spec=spec || '{"platforms":["pinterest","facebook"]}'
      where status='claimed'`, choose, /in progress/);
  });
  await t.test('legacy pick and keep-all cannot modify picture or text slots', async () => {
    const legacy = () => db.query('select hq_choose_slot($1,$2)', [slot, idea]);
    const keep = async () => (await db.query('select hq_keep_recommended($1,current_date+7) n',[brand])).rows[0].n;
    await db.exec(`begin; update content_slots set state='open', locked_at=null, chosen_by='existing',
      recommended_piece_id='${idea}'`);
    try {
      for (const kind of ['image','text']) {
        await db.query('update content_slots set kind=$1',[kind]);
        await assert.rejects(legacy, /Plan the Week/);
        await db.exec('rollback; begin;');
        await db.query("update content_slots set state='open',locked_at=null,chosen_by='existing',kind=$1,recommended_piece_id=$2",[kind,idea]);
        assert.equal(await keep(), 0);
        assert.equal((await row()).chosen_piece_id, prior);
      }
      await db.exec("update content_slots set kind='video'");
      assert.equal(await keep(), 1);
      assert.equal((await row()).chosen_piece_id, idea);
    } finally { await db.exec('rollback'); }
  });
  await t.test('a finished replacement may be approved only against its latest recorded booking', async () => {
    const ready = `
      select hq_week_review('${slot}','${version}','pick','${idea}','${JSON.stringify(pick)}');
      update content_items set stage='ready',due_date=(select post_date from content_slots),
        brief='{"daily_post":{"post_status":"ready","media":[{"kind":"image","drive_file_id":"picture_654321"}]}}'
        where id='${idea}';
      insert into content_placements values (gen_random_uuid(),'${idea}','${brand}','facebook',
        'planned',null,'{"caption":"${caption}"}');`;
    const review = async () => save('approve', idea, {version, caption},
      (await db.query('select updated_at::text v from content_slots')).rows[0].v);
    await blocked(ready + "update content_placements set id=gen_random_uuid() where status='scheduled'", review, /Confirm/);
    await blocked(ready + "delete from content_placements where status='scheduled'", review, /Confirm/);
    await blocked(ready + `update content_slots set history=history || '[{"what":"week_pick","piece_id":"${idea}"}]'`, review, /Confirm/);
    await blocked(ready + `update content_items set due_date=due_date+1 where id='${idea}'`, review, /Verify/);
    await blocked(ready + "update content_placements set receipt='{}' where status='planned'", review, /Verify/);
    await blocked(ready + `update content_items set updated_at=now() where id='${idea}'`, review, /Refresh/);
    await db.exec('begin; ' + ready);
    try {
      const placements = async () => (await db.query('select * from content_placements order by id')).rows;
      const before = await placements();
      await review();
      assert.deepEqual(await placements(), before);
      const s = await row();
      assert.equal(s.history[1].what, 'week_approve');
      assert.equal(s.history[1].prior_booking_id, booking);
      assert.equal(s.chosen_piece_id, idea);
      assert.equal(s.job_id, job);
    } finally { await db.exec('rollback'); }
  });
  await t.test('exact approval only records history, even after cutoff while work is in progress', async () => {
    await db.exec("begin; update agent_handoffs set status='active'; update content_slots set lock_at=now()");
    try {
      await approve();
      const s = await row();
      assert.equal(s.history[0].what, 'week_approve');
      assert.equal(s.chosen_by, 'muse');
      assert.equal(s.chosen_piece_id, prior);
      assert.equal(s.choice, 'existing');
    } finally { await db.exec('rollback'); }
  });
  await t.test('on an open slot, the owner can clear a draft headline and pick the recommendation', async () => {
    await db.exec(`begin; delete from content_placements;
      update content_slots set state='open', locked_at=null, chosen_piece_id=null, recommended_piece_id='${idea}'`);
    try {
      const draft = await save('draft', idea, pick);
      await save('pick', idea, {title:pick.title,headline:''}, draft.updated_at);
      const s = await row();
      assert.equal(s.choice, 'recommended');
      assert.equal(s.history[0].copy.headline, pick.headline);
      assert.equal(s.history[1].copy.headline, '');
    } finally { await db.exec('rollback'); }
  });
  await t.test('custom stories need a title and can never approve or bypass a conflicting job', async () => {
    await assert.rejects(() => save('draft', null, {visual:'New crop'}), /Invalid/);
    await assert.rejects(() => save('pick', null, {title:'  '}), /Invalid/);
    await assert.rejects(() => save('approve', null, {version, caption}), /Missing/);
    await blocked("update agent_handoffs set status='claimed'", () => save('pick', null, pick), /in progress/);
    assert.equal((await db.query('select * from content_items')).rows.length, 2);
  });
  await t.test('custom drafts create nothing, and a pick adds exactly one editable idea despite retries', async () => {
    await db.exec("begin; update content_slots set options='[]'");
    const inventory = async () => (await db.query('select * from content_items order by id')).rows;
    const booked = async () => (await db.query('select * from content_placements')).rows;
    const jobs = async () => (await db.query('select * from agent_handoffs')).rows;
    try {
      const before = await inventory(), original = await booked(), work = await jobs();
      const draft = await save('draft', null, pick);
      assert.equal(draft.piece_id, null);
      const untouched = await row();
      assert.equal(untouched.history[0].piece_id, null);
      assert.equal(untouched.chosen_piece_id, prior);
      assert.deepEqual(untouched.options, []);
      assert.deepEqual(await inventory(), before);
      const reply = await save('pick', null, pick, draft.updated_at);
      const s = await row();
      assert.ok(reply.piece_id);
      assert.equal(s.choice, 'own');
      assert.equal(s.chosen_piece_id, reply.piece_id);
      assert.equal(s.options.length, 1);
      assert.equal(s.options[0].piece_id, reply.piece_id);
      assert.equal(s.options[0].title, pick.title);
      assert.equal(s.history[1].prior_booking_id, booking);
      const fresh = (await inventory()).find(i => i.id === reply.piece_id);
      assert.equal(fresh.created_by, admin);
      assert.equal(fresh.project_id, brand);
      assert.equal(fresh.title, pick.title);
      assert.equal(fresh.hook, pick.headline);
      assert.equal(fresh.stage, 'idea');
      assert.equal(fresh.format, 'post');
      await db.exec('savepoint retry');
      await assert.rejects(() => save('pick', null, pick, draft.updated_at), /Plan changed/);
      await db.exec('rollback to retry');
      await save('pick', reply.piece_id, {title: 'Revised'}, reply.updated_at);
      assert.equal((await row()).choice, 'own');
      assert.equal((await inventory()).length, before.length + 1);
      assert.deepEqual(await booked(), original);
      assert.deepEqual(await jobs(), work);
    } finally { await db.exec('rollback'); }
  });
  await t.test('draft never picks, replacement preserves the booking and stale tabs cannot overwrite', async () => {
    const draft = await save('draft', prior, {visual:'Tighter crop'});
    const before = await row();
    assert.equal(before.chosen_by, 'muse');
    assert.equal(before.chosen_piece_id, prior);
    assert.equal(before.history[0].what, 'week_draft');
    await assert.rejects(choose, /Plan changed/);
    const reply = await save('pick', idea, pick, draft.updated_at);
    assert.equal(reply.piece_id, idea);
    const s = await row();
    assert.equal(s.chosen_by, 'owner');
    assert.equal(s.choice, 'alternative');
    assert.equal(s.job_id, job);
    assert.equal(s.state, 'job_sent');
    assert.equal(s.history[1].what, 'week_pick');
    assert.deepEqual(s.history[1].copy, pick);
    assert.equal(s.history[1].prior_piece_id, prior);
    assert.equal(s.history[1].prior_booking_id, booking);
    assert.equal((await db.query('select content_item_id from content_placements')).rows[0].content_item_id, prior);
  });
});
