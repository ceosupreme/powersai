DO $fix$
DECLARE body text; fn text;
BEGIN
  FOREACH fn IN ARRAY ARRAY[
    'public.hq_lead_import(jsonb,text,text,uuid,boolean)',
    'public.hq_lead_bulk_update(uuid[],text,uuid,text,text)',
    'public.hq_sales_activity_summary(date,date)'
  ] LOOP
    SELECT pg_get_functiondef(fn::regprocedure) INTO body;
    body := replace(body, 'public.hq_sales_team(v_uid)', 'public.hq_sales_team()');
    EXECUTE body;
  END LOOP;
END $fix$;
