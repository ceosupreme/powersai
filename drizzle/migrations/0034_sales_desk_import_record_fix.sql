DO $fix$
DECLARE body text;
BEGIN
  SELECT pg_get_functiondef('public.hq_lead_import(jsonb,text,text,uuid,boolean)'::regprocedure) INTO body;
  body := replace(body, 'v_existing record;', E'v_existing_id uuid;\n  v_existing_status text;\n  v_existing_assigned_to uuid;');
  body := replace(body, 'v_existing := NULL;', E'v_existing_id := NULL;\n    v_existing_status := NULL;\n    v_existing_assigned_to := NULL;');
  body := replace(body, 'SELECT p.id, p.business_name, p.status, p.assigned_to', 'SELECT p.id, p.status, p.assigned_to');
  body := replace(body, 'INTO v_existing', 'INTO v_existing_id, v_existing_status, v_existing_assigned_to');
  body := replace(body, 'IF v_existing.id IS NOT NULL THEN', 'IF v_existing_id IS NOT NULL THEN');
  body := replace(body, 'v_existing.id', 'v_existing_id');
  body := replace(body, 'v_existing.status', 'v_existing_status');
  body := replace(body, 'v_existing.assigned_to', 'v_existing_assigned_to');
  EXECUTE body;
END $fix$;
