/* Brand discovery. Read-only. Select by brand for a single assignment.
   This ranks research leads only. Verify the actual sources before writing. */
WITH d AS (SELECT (now() at time zone 'America/Los_Angeles')::date today),
brands AS (
 SELECT v.id,v.name FROM venues v JOIN brand_kits b ON b.project_id=v.id
 WHERE v.is_active AND NOT b.archived AND b.content_mode<>'parked'
), input AS (
 SELECT t.id,t.venue_id brand,coalesce(nullif(t.data->>'subject',''),t.keyword) subject,
 t.trend_type kind,t.captured_on seen,least(t.make_by,t.captured_on+case when t.trend_type='news_spike' then 2 else 7 end) expires,
 coalesce(nullif(t.data->>'top_post_url',''),t.source_url) url,
 null::numeric mult, t.data->>'views' audience, t.direction='rising' rising, null::text reference, null::text metric
 FROM trend_watch t,d WHERE t.trend_type is not null AND t.captured_on between d.today-7 and d.today
 UNION ALL
 SELECT p.id,p.venue_id,coalesce(nullif(p.topic,''),p.hook_text),'competitor',p.captured_on,
 least(p.captured_on+30,(p.posted_at at time zone 'America/Los_Angeles')::date+90),p.post_url,
 case when p.baseline_views>0 then p.outlier_multiple end,p.views::text,false,concat_ws(' • ',p.platform,p.account_handle,p.format),
 coalesce(p.data->>'baseline_metric',p.data->>'baseline_basis',p.data->>'baseline_note','Verify the metric on the source record')
 FROM post_results_latest p,d WHERE p.owner='competitor' AND p.captured_on between d.today-30 and d.today
 AND p.posted_at<=now() AND p.outlier_multiple>=3 AND p.baseline_views>0
), signals AS MATERIALIZED (
 SELECT i.*, lower(substring(i.url from '^https?://(?:www\.)?([^/?#]+)')) host,
 lower(regexp_replace(trim(subject),'[^[:alnum:]]+',' ','g')) norm,
 i.url ~* '^https?://([a-z0-9-]+\.)*(youtu\.be/[\w-]+|youtube\.com/(watch\?[^#]*v=|shorts/)|instagram\.com/(reel|p)/|facebook\.com/(reel/|[^/]+/(posts|videos)/)|tiktok\.com/@[^/]+/video/|reddit\.com/r/[^/]+/comments/|x\.com/[^/]+/status/)' direct,
 array(select distinct w from regexp_split_to_table(lower(i.subject),'[^[:alnum:]]+') w
 where length(w)>=4 and w !~ '^[0-9]+$' and w not in ('other','season','through','week','years','days','diego','california','christmas','free','vegas','here','first','last','january','november','market','social','brand','about','this','that','with','best','have','your','will','what','from','they','december','after','most','before','there','their','than','into','when','which','where','does','video','news','holiday','ideas','trend','trending','today')) words
 FROM input i JOIN brands b ON b.id=i.brand CROSS JOIN d
 WHERE i.expires>=d.today AND nullif(trim(i.subject),'') is not null
 AND i.url ~* '^https?://[^/]+/[^/?#]' AND i.url !~* '/(explore|hashtag|search|results|trending)([/?#]|$)'
), evidence AS (
 SELECT s.*, x.related,x.related_url,
 case when s.direct and s.mult>=3 then 1
      when x.related>0 then 2
      when s.direct and s.audience ~ '^[1-9][0-9]*$' then 3
      when s.kind='news_spike' or s.rising then 4 else 5 end band
 FROM signals s
 LEFT JOIN LATERAL (
  SELECT count(distinct r.host) related, min(r.url) related_url
  FROM signals r WHERE r.brand=s.brand and r.host<>s.host AND r.words && s.words AND r.url<>s.url
  AND (select count(*) from unnest(r.words) w where w=any(s.words))>=greatest(2,ceil(0.50*least(cardinality(s.words),cardinality(r.words))))
 ) x on true
 WHERE NOT EXISTS (
  SELECT 1 FROM content_items ci LEFT JOIN content_placements cp ON cp.content_item_id=ci.id
  WHERE ci.project_id=s.brand AND (cp.status in ('scheduled','published') and cp.scheduled_for>=now()-interval '14 days'
   or ci.published_at>=now()-interval '14 days')
  AND (ci.brief->>'source_trend_watch_id'=s.id::text or ci.brief->>'evidence_id'=s.id::text
   or lower(trim(ci.title))=lower(trim(s.subject))))
), unique_subject AS (
 SELECT distinct on(brand,norm) * FROM evidence ORDER BY brand,norm,band,seen desc,id
), ranked AS (
 SELECT e.*, row_number() over(partition by brand order by band,related desc,mult desc nulls last,
   seen desc,case when direct and audience ~ '^[0-9]{1,18}$' then audience::numeric end desc nulls last,id) pos
 FROM unique_subject e
), ideas AS (
 SELECT i.project_id, i.id, i.title, i.brief, row_number() over(partition by project_id order by i.created_at desc,i.id) pos
 FROM content_items i CROSS JOIN d WHERE (case when i.brief->>'make_by' ~ '^\d{4}-\d{2}-\d{2}$' then i.brief->>'make_by' >= to_char(d.today,'YYYY-MM-DD') else true end) AND i.stage='idea' and i.purpose like 'Radar brief%' and i.brief->>'editorial_status'='pitch'
 AND i.approved_at is null AND i.recipe_version is null AND i.created_at>=now()-interval '21 days' AND NOT EXISTS (select 1 from content_placements p where p.content_item_id=i.id and p.status<>'withdrawn')
 AND NOT EXISTS (select 1 from content_slots s where s.chosen_piece_id=i.id)
)
SELECT b.name brand,
 coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('rank',pos,'subject',subject,'source',url,'lead_id',id,
 'basis',case band when 1 then 'Recorded account-relative outlier' when 2 then 'Possible subject match. Check both sources.' when 3 then 'Social post with reported views' when 4 then 'Timely lead' else 'Niche lead' end,
 'observed',seen,'reference',reference,'metric',metric,'other_source',related_url,'account_multiple',case when direct then mult end,'use_by',expires)) order by pos) from ranked r where r.brand=b.id and r.pos<=3),'[]') market,
 coalesce((select jsonb_agg(jsonb_build_object('item',i.id,'opening',i.title,'scene',i.brief->>'visual','payoff',i.brief->>'payoff') order by i.pos) from ideas i where i.project_id=b.id and i.pos<=3),'[]') pitches,
 (select p.id from audience_pains p where p.project_id=b.id and p.status='unanswered' order by p.pain_score desc nulls last,p.last_seen desc nulls last,p.id limit 1) question_id
FROM brands b ORDER BY b.name
