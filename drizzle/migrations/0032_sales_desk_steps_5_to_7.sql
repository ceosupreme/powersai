-- 1. Google search budget tracking on miner_runs + cap in sales_settings
ALTER TABLE public.miner_runs ADD COLUMN IF NOT EXISTS searches_used integer NOT NULL DEFAULT 0;
ALTER TABLE public.miner_runs ADD COLUMN IF NOT EXISTS mode text NOT NULL DEFAULT 'checkup';

INSERT INTO public.sales_settings(key, value)
VALUES ('google_search_monthly_cap', '900'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- 2. Helper to normalize website domain for duplicate matching
CREATE OR REPLACE FUNCTION public.hq_normalize_domain(p_url text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT NULLIF(
    lower(
      regexp_replace(
        regexp_replace(
          regexp_replace(COALESCE(trim(p_url), ''), '^https?://', '', 'i'),
          '^www\.', '', 'i'
        ),
        '[/?#].*$', ''
      )
    ),
    ''
  )
$$;
REVOKE ALL ON FUNCTION public.hq_normalize_domain(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hq_normalize_domain(text) TO authenticated, service_role;

-- 3. Checked list import (preview + commit)
CREATE OR REPLACE FUNCTION public.hq_lead_import(
  p_rows jsonb,
  p_lead_type text DEFAULT 'other',
  p_found_by text DEFAULT NULL,
  p_brought_by uuid DEFAULT NULL,
  p_commit boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_is_admin boolean;
  v_brought_by uuid;
  v_actor_name text;
  v_source text;
  v_len int;
  v_row jsonb;
  v_idx int;
  v_bname text;
  v_cname text;
  v_phone text;
  v_phone10 text;
  v_email text;
  v_website text;
  v_domain text;
  v_city text;
  v_trade text;
  v_notes text;
  v_row_source text;
  v_place_id text;
  v_status text;
  v_reason text;
  v_existing record;
  v_dnc boolean;
  v_seen_phones text[] := ARRAY[]::text[];
  v_seen_emails text[] := ARRAY[]::text[];
  v_seen_domains text[] := ARRAY[]::text[];
  v_seen_names text[] := ARRAY[]::text[];
  v_seen_places text[] := ARRAY[]::text[];
  v_name_key text;
  v_results jsonb := '[]'::jsonb;
  v_new_count int := 0;
  v_dup_count int := 0;
  v_missing_count int := 0;
  v_dnc_count int := 0;
  v_invalid_count int := 0;
  v_added int := 0;
  v_new_id uuid;
  v_final_found_by text;
  v_source_url text;
BEGIN
  IF v_uid IS NULL OR NOT public.hq_sales_team(v_uid) THEN
    RAISE EXCEPTION 'Sales team access required';
  END IF;

  IF p_rows IS NULL OR jsonb_typeof(p_rows) <> 'array' THEN
    RAISE EXCEPTION 'Rows must be a list';
  END IF;

  v_len := jsonb_array_length(p_rows);
  IF v_len = 0 THEN
    RAISE EXCEPTION 'Add at least one row to import';
  END IF;
  IF v_len > 500 THEN
    RAISE EXCEPTION 'A list can have at most 500 rows at a time';
  END IF;

  IF p_lead_type NOT IN ('no_website','weak_website','hand_raise','bar_restaurant','network','other') THEN
    RAISE EXCEPTION 'Choose a valid lead type';
  END IF;

  v_is_admin := public.has_role(v_uid, 'admin');
  v_brought_by := CASE WHEN v_is_admin AND p_brought_by IS NOT NULL THEN p_brought_by ELSE v_uid END;
  v_source := CASE WHEN p_lead_type = 'network' THEN 'network' ELSE 'manual' END;

  SELECT COALESCE(NULLIF(trim(full_name), ''), NULLIF(trim(email), ''), 'Team member')
    INTO v_actor_name
    FROM public.profiles WHERE id = v_uid;
  v_actor_name := COALESCE(v_actor_name, 'Team member');

  FOR v_idx IN 0..(v_len - 1) LOOP
    v_row := p_rows -> v_idx;
    v_bname := NULLIF(trim(COALESCE(v_row->>'business_name', '')), '');
    v_cname := NULLIF(trim(COALESCE(v_row->>'contact_name', '')), '');
    v_phone := NULLIF(trim(COALESCE(v_row->>'phone', '')), '');
    v_email := public.hq_normalize_email(v_row->>'email');
    v_website := NULLIF(trim(COALESCE(v_row->>'website', '')), '');
    v_domain := public.hq_normalize_domain(v_website);
    v_city := NULLIF(trim(COALESCE(v_row->>'city', '')), '');
    v_trade := NULLIF(trim(COALESCE(v_row->>'trade', '')), '');
    v_notes := NULLIF(trim(COALESCE(v_row->>'notes', '')), '');
    v_row_source := NULLIF(trim(COALESCE(v_row->>'where_from', '')), '');
    v_place_id := NULLIF(trim(COALESCE(v_row->>'place_id', '')), '');

    v_phone10 := regexp_replace(COALESCE(v_phone, ''), '\D', '', 'g');
    IF length(v_phone10) >= 10 THEN
      v_phone10 := right(v_phone10, 10);
    ELSE
      v_phone10 := NULL;
    END IF;

    v_name_key := CASE WHEN v_bname IS NOT NULL AND v_city IS NOT NULL
      THEN lower(v_bname) || '|' || lower(v_city) ELSE NULL END;

    v_status := 'new';
    v_reason := NULL;
    v_existing := NULL;

    IF v_bname IS NULL THEN
      v_status := 'invalid';
      v_reason := 'Missing business name';
      v_invalid_count := v_invalid_count + 1;
    ELSIF v_phone10 IS NULL AND v_email IS NULL THEN
      v_status := 'missing_contact';
      v_reason := 'Missing a phone and email';
      v_missing_count := v_missing_count + 1;
    ELSE
      -- Check Do Not Contact first
      SELECT EXISTS (
        SELECT 1 FROM public.prospects p
        WHERE p.do_not_contact = true AND (
          (v_phone10 IS NOT NULL AND length(regexp_replace(COALESCE(p.phone,''), '\D', '', 'g')) >= 10
            AND right(regexp_replace(COALESCE(p.phone,''), '\D', '', 'g'), 10) = v_phone10)
          OR (v_email IS NOT NULL AND lower(trim(COALESCE(p.email,''))) = v_email)
        )
      ) OR EXISTS (
        SELECT 1 FROM public.contact_points cp
        WHERE cp.opted_out = true AND (
          (v_phone10 IS NOT NULL AND cp.kind = 'phone'
            AND right(regexp_replace(COALESCE(cp.value,''), '\D', '', 'g'), 10) = v_phone10)
          OR (v_email IS NOT NULL AND cp.kind = 'email' AND lower(trim(COALESCE(cp.value,''))) = v_email)
        )
      ) INTO v_dnc;

      IF v_dnc THEN
        v_status := 'do_not_contact';
        v_reason := 'Marked do not contact';
        v_dnc_count := v_dnc_count + 1;
      ELSE
        -- Check existing in HQ
        SELECT p.id, p.business_name, p.status, p.assigned_to
          INTO v_existing
          FROM public.prospects p
          WHERE (v_place_id IS NOT NULL AND p.place_id = v_place_id)
             OR (v_phone10 IS NOT NULL AND length(regexp_replace(COALESCE(p.phone,''), '\D', '', 'g')) >= 10
                 AND right(regexp_replace(COALESCE(p.phone,''), '\D', '', 'g'), 10) = v_phone10)
             OR (v_phone10 IS NOT NULL AND EXISTS (
                 SELECT 1 FROM public.contact_points cp
                 WHERE cp.prospect_id = p.id AND cp.kind = 'phone'
                   AND length(regexp_replace(COALESCE(cp.value,''), '\D', '', 'g')) >= 10
                   AND right(regexp_replace(COALESCE(cp.value,''), '\D', '', 'g'), 10) = v_phone10
               ))
             OR (v_email IS NOT NULL AND lower(trim(COALESCE(p.email,''))) = v_email)
             OR (v_email IS NOT NULL AND EXISTS (
                 SELECT 1 FROM public.contact_points cp
                 WHERE cp.prospect_id = p.id AND cp.kind = 'email'
                   AND lower(trim(COALESCE(cp.value,''))) = v_email
               ))
             OR (v_domain IS NOT NULL AND public.hq_normalize_domain(p.website) = v_domain)
             OR (v_name_key IS NOT NULL AND lower(trim(p.business_name)) = lower(v_bname)
                 AND lower(trim(COALESCE(p.city,''))) = lower(v_city))
          LIMIT 1;

        IF v_existing.id IS NOT NULL THEN
          v_status := 'duplicate';
          v_reason := 'Already in HQ';
          v_dup_count := v_dup_count + 1;
        ELSIF (v_place_id IS NOT NULL AND v_place_id = ANY(v_seen_places))
           OR (v_phone10 IS NOT NULL AND v_phone10 = ANY(v_seen_phones))
           OR (v_email IS NOT NULL AND v_email = ANY(v_seen_emails))
           OR (v_domain IS NOT NULL AND v_domain = ANY(v_seen_domains))
           OR (v_name_key IS NOT NULL AND v_name_key = ANY(v_seen_names)) THEN
          v_status := 'duplicate';
          v_reason := 'Duplicate in this list';
          v_dup_count := v_dup_count + 1;
        ELSE
          v_new_count := v_new_count + 1;
          IF v_place_id IS NOT NULL THEN v_seen_places := array_append(v_seen_places, v_place_id); END IF;
          IF v_phone10 IS NOT NULL THEN v_seen_phones := array_append(v_seen_phones, v_phone10); END IF;
          IF v_email IS NOT NULL THEN v_seen_emails := array_append(v_seen_emails, v_email); END IF;
          IF v_domain IS NOT NULL THEN v_seen_domains := array_append(v_seen_domains, v_domain); END IF;
          IF v_name_key IS NOT NULL THEN v_seen_names := array_append(v_seen_names, v_name_key); END IF;

          IF p_commit THEN
            v_source_url := CASE WHEN v_row_source ~* '^https?://' THEN v_row_source ELSE NULL END;
            v_final_found_by := COALESCE(
              CASE WHEN v_row_source IS NOT NULL AND v_source_url IS NULL THEN v_row_source ELSE NULL END,
              NULLIF(trim(COALESCE(p_found_by, '')), ''),
              'List import'
            );

            INSERT INTO public.prospects (
              business_name, contact_name, phone, email, website, city, niche, notes,
              source, source_url, status, assigned_to, lead_type, found_by, brought_by, place_id
            ) VALUES (
              v_bname, v_cname, v_phone, v_email, v_website, v_city, v_trade, v_notes,
              v_source, v_source_url, 'new', NULL, p_lead_type, v_final_found_by, v_brought_by, v_place_id
            )
            RETURNING id INTO v_new_id;

            INSERT INTO public.prospect_activity (prospect_id, kind, summary, created_by)
            VALUES (v_new_id, 'note', 'Added in a list by ' || v_actor_name, v_uid);

            v_added := v_added + 1;
          END IF;
        END IF;
      END IF;
    END IF;

    v_results := v_results || jsonb_build_object(
      'index', v_idx,
      'business_name', COALESCE(v_bname, ''),
      'phone', v_phone,
      'email', v_email,
      'city', v_city,
      'status', v_status,
      'reason', v_reason,
      'existing_id', v_existing.id,
      'existing_status', v_existing.status,
      'existing_assigned_to', v_existing.assigned_to
    );
  END LOOP;

  RETURN jsonb_build_object(
    'ok', true,
    'committed', p_commit,
    'added', v_added,
    'counts', jsonb_build_object(
      'new', v_new_count,
      'duplicate', v_dup_count,
      'missing_contact', v_missing_count,
      'do_not_contact', v_dnc_count,
      'invalid', v_invalid_count
    ),
    'rows', v_results
  );
END;
$$;
REVOKE ALL ON FUNCTION public.hq_lead_import(jsonb, text, text, uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hq_lead_import(jsonb, text, text, uuid, boolean) TO authenticated, service_role;

-- 4. Checked bulk update with hand-off notes
CREATE OR REPLACE FUNCTION public.hq_lead_bulk_update(
  p_ids uuid[],
  p_action text,
  p_target_user uuid DEFAULT NULL,
  p_lead_type text DEFAULT NULL,
  p_handoff_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_is_admin boolean;
  v_target uuid;
  v_note text := NULLIF(trim(COALESCE(p_handoff_note, '')), '');
  v_p record;
  v_from_name text;
  v_to_name text;
  v_updated int := 0;
  v_handoffs int := 0;
  v_has_activity boolean;
BEGIN
  IF v_uid IS NULL OR NOT public.hq_sales_team(v_uid) THEN
    RAISE EXCEPTION 'Sales team access required';
  END IF;

  IF p_ids IS NULL OR COALESCE(array_length(p_ids, 1), 0) = 0 THEN
    RAISE EXCEPTION 'Select at least one lead';
  END IF;
  IF array_length(p_ids, 1) > 500 THEN
    RAISE EXCEPTION 'Update at most 500 leads at a time';
  END IF;

  v_is_admin := public.has_role(v_uid, 'admin');

  IF p_action = 'set_lead_type' THEN
    IF NOT v_is_admin THEN
      RAISE EXCEPTION 'Only admins can set lead type';
    END IF;
    IF p_lead_type NOT IN ('no_website','weak_website','hand_raise','bar_restaurant','network','other') THEN
      RAISE EXCEPTION 'Choose a valid lead type';
    END IF;
    UPDATE public.prospects SET lead_type = p_lead_type WHERE id = ANY(p_ids);
    GET DIAGNOSTICS v_updated = ROW_COUNT;
    RETURN jsonb_build_object('ok', true, 'updated', v_updated, 'handoffs', 0);

  ELSIF p_action = 'make_open' THEN
    IF NOT v_is_admin THEN
      IF EXISTS (
        SELECT 1 FROM public.prospects
        WHERE id = ANY(p_ids) AND assigned_to IS NOT NULL AND assigned_to <> v_uid
      ) THEN
        RAISE EXCEPTION 'You can only make your own leads open';
      END IF;
    END IF;
    UPDATE public.prospects SET assigned_to = NULL WHERE id = ANY(p_ids);
    GET DIAGNOSTICS v_updated = ROW_COUNT;
    RETURN jsonb_build_object('ok', true, 'updated', v_updated, 'handoffs', 0);

  ELSIF p_action = 'assign' THEN
    v_target := COALESCE(p_target_user, v_uid);
    IF v_target <> v_uid AND NOT v_is_admin THEN
      RAISE EXCEPTION 'Only admins can assign leads to someone else';
    END IF;

    SELECT COALESCE(NULLIF(trim(full_name), ''), NULLIF(trim(email), ''), 'Team member')
      INTO v_to_name FROM public.profiles WHERE id = v_target;
    v_to_name := COALESCE(v_to_name, 'Team member');

    FOR v_p IN SELECT id, assigned_to FROM public.prospects WHERE id = ANY(p_ids) LOOP
      IF v_p.assigned_to IS NOT NULL AND v_p.assigned_to IS DISTINCT FROM v_target THEN
        SELECT EXISTS (
          SELECT 1 FROM public.prospect_activity a WHERE a.prospect_id = v_p.id
        ) INTO v_has_activity;
        IF v_has_activity THEN
          IF v_note IS NULL THEN
            RAISE EXCEPTION 'Add a short hand-off note when moving a lead with activity to another person';
          END IF;
          SELECT COALESCE(NULLIF(trim(full_name), ''), NULLIF(trim(email), ''), 'Team member')
            INTO v_from_name FROM public.profiles WHERE id = v_p.assigned_to;
          v_from_name := COALESCE(v_from_name, 'Team member');
          INSERT INTO public.prospect_activity (prospect_id, kind, summary, created_by)
          VALUES (v_p.id, 'note', 'Handed from ' || v_from_name || ' to ' || v_to_name || ': ' || v_note, v_uid);
          v_handoffs := v_handoffs + 1;
        END IF;
      END IF;

      UPDATE public.prospects SET assigned_to = v_target WHERE id = v_p.id;
      v_updated := v_updated + 1;
    END LOOP;

    RETURN jsonb_build_object('ok', true, 'updated', v_updated, 'handoffs', v_handoffs);
  ELSE
    RAISE EXCEPTION 'Unknown bulk action: %', p_action;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.hq_lead_bulk_update(uuid[], text, uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hq_lead_bulk_update(uuid[], text, uuid, text, text) TO authenticated, service_role;

-- 5. Fast sales activity summary (replaces full prospect_activity download)
CREATE OR REPLACE FUNCTION public.hq_sales_activity_summary(
  p_from date DEFAULT NULL,
  p_to date DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_is_admin boolean;
  v_today date := (now() AT TIME ZONE 'America/Los_Angeles')::date;
  v_week_start date := date_trunc('week', ((now() AT TIME ZONE 'America/Los_Angeles')::date)::timestamp)::date;
  v_from date := COALESCE(p_from, v_week_start);
  v_to date := COALESCE(p_to, v_today);
  v_today_stats jsonb;
  v_range_stats jsonb;
  v_skipped uuid[];
  v_streak int := 0;
  v_check_day date := v_today;
  v_active_days date[];
  v_handoff_notes jsonb;
  v_stale_released jsonb := '[]'::jsonb;
BEGIN
  IF v_uid IS NULL OR NOT public.hq_sales_team(v_uid) THEN
    RAISE EXCEPTION 'Sales team access required';
  END IF;

  v_is_admin := public.has_role(v_uid, 'admin');

  WITH act AS (
    SELECT
      created_by AS user_id,
      (created_at AT TIME ZONE 'America/Los_Angeles')::date AS pt_day,
      summary
    FROM public.prospect_activity
    WHERE created_by IS NOT NULL
      AND (v_is_admin OR created_by = v_uid)
      AND (created_at AT TIME ZONE 'America/Los_Angeles')::date BETWEEN LEAST(v_from, v_today) AND GREATEST(v_to, v_today)
  ),
  won_rows AS (
    SELECT
      COALESCE(closed_by, assigned_to) AS user_id,
      (won_confirmed_at AT TIME ZONE 'America/Los_Angeles')::date AS pt_day
    FROM public.prospects
    WHERE won_confirmed_at IS NOT NULL
      AND COALESCE(closed_by, assigned_to) IS NOT NULL
      AND (v_is_admin OR COALESCE(closed_by, assigned_to) = v_uid)
      AND (won_confirmed_at AT TIME ZONE 'America/Los_Angeles')::date BETWEEN LEAST(v_from, v_today) AND GREATEST(v_to, v_today)
  ),
  today_agg AS (
    SELECT
      u.user_id,
      COALESCE(a.dials, 0) AS dials,
      COALESCE(a.conversations, 0) AS conversations,
      COALESCE(a.preview_yeses, 0) AS preview_yeses,
      COALESCE(a.intro_booked, 0) AS intro_booked,
      COALESCE(a.pending_closes, 0) AS pending_closes,
      COALESCE(w.won, 0) AS won
    FROM (
      SELECT user_id FROM act WHERE pt_day = v_today
      UNION
      SELECT user_id FROM won_rows WHERE pt_day = v_today
      UNION
      SELECT v_uid
    ) u
    LEFT JOIN (
      SELECT
        user_id,
        count(*) FILTER (WHERE summary = 'Dial started') AS dials,
        count(*) FILTER (WHERE summary LIKE '%[result:%' AND summary ~ '^(preview yes|intro booked|follow up|not interested|stop|pending close|hand to sean)') AS conversations,
        count(*) FILTER (WHERE summary LIKE '%[result:%' AND summary LIKE 'preview yes%') AS preview_yeses,
        count(*) FILTER (WHERE summary LIKE '%[result:%' AND summary LIKE 'intro booked%') AS intro_booked,
        count(*) FILTER (WHERE summary LIKE '%[result:%' AND summary LIKE 'pending close%') AS pending_closes
      FROM act WHERE pt_day = v_today GROUP BY user_id
    ) a ON a.user_id = u.user_id
    LEFT JOIN (
      SELECT user_id, count(*) AS won FROM won_rows WHERE pt_day = v_today GROUP BY user_id
    ) w ON w.user_id = u.user_id
  ),
  range_agg AS (
    SELECT
      u.user_id,
      COALESCE(a.dials, 0) AS dials,
      COALESCE(a.conversations, 0) AS conversations,
      COALESCE(a.preview_yeses, 0) AS preview_yeses,
      COALESCE(a.intro_booked, 0) AS intro_booked,
      COALESCE(a.pending_closes, 0) AS pending_closes,
      COALESCE(w.won, 0) AS won
    FROM (
      SELECT user_id FROM act WHERE pt_day BETWEEN v_from AND v_to
      UNION
      SELECT user_id FROM won_rows WHERE pt_day BETWEEN v_from AND v_to
      UNION
      SELECT v_uid
    ) u
    LEFT JOIN (
      SELECT
        user_id,
        count(*) FILTER (WHERE summary = 'Dial started') AS dials,
        count(*) FILTER (WHERE summary LIKE '%[result:%' AND summary ~ '^(preview yes|intro booked|follow up|not interested|stop|pending close|hand to sean)') AS conversations,
        count(*) FILTER (WHERE summary LIKE '%[result:%' AND summary LIKE 'preview yes%') AS preview_yeses,
        count(*) FILTER (WHERE summary LIKE '%[result:%' AND summary LIKE 'intro booked%') AS intro_booked,
        count(*) FILTER (WHERE summary LIKE '%[result:%' AND summary LIKE 'pending close%') AS pending_closes
      FROM act WHERE pt_day BETWEEN v_from AND v_to GROUP BY user_id
    ) a ON a.user_id = u.user_id
    LEFT JOIN (
      SELECT user_id, count(*) AS won FROM won_rows WHERE pt_day BETWEEN v_from AND v_to GROUP BY user_id
    ) w ON w.user_id = u.user_id
  )
  SELECT
    COALESCE((SELECT jsonb_agg(row_to_json(today_agg)) FROM today_agg), '[]'::jsonb),
    COALESCE((SELECT jsonb_agg(row_to_json(range_agg)) FROM range_agg), '[]'::jsonb)
  INTO v_today_stats, v_range_stats;

  -- Caller's skipped lead IDs today
  SELECT COALESCE(array_agg(DISTINCT prospect_id), ARRAY[]::uuid[])
    INTO v_skipped
    FROM public.prospect_activity
    WHERE created_by = v_uid
      AND summary = 'Skipped until tomorrow'
      AND (created_at AT TIME ZONE 'America/Los_Angeles')::date = v_today;

  -- Caller's day streak
  SELECT COALESCE(array_agg(DISTINCT (created_at AT TIME ZONE 'America/Los_Angeles')::date), ARRAY[]::date[])
    INTO v_active_days
    FROM public.prospect_activity
    WHERE created_by = v_uid
      AND (summary = 'Dial started' OR summary LIKE '%[result:%')
      AND created_at >= now() - interval '370 days';

  WHILE v_streak < 365 AND v_check_day = ANY(v_active_days) LOOP
    v_streak := v_streak + 1;
    v_check_day := v_check_day - 1;
  END LOOP;

  -- Newest hand-off note per lead (last 90 days)
  SELECT COALESCE(
    jsonb_object_agg(prospect_id::text, jsonb_build_object('summary', summary, 'created_at', created_at)),
    '{}'::jsonb
  )
    INTO v_handoff_notes
    FROM (
      SELECT DISTINCT ON (prospect_id) prospect_id, summary, created_at
      FROM public.prospect_activity
      WHERE summary LIKE 'Handed from %'
        AND created_at >= now() - interval '90 days'
      ORDER BY prospect_id, created_at DESC
    ) h;

  -- Stale-released leads in last 7 days (admins only)
  IF v_is_admin THEN
    SELECT COALESCE(jsonb_agg(row_to_json(s)), '[]'::jsonb)
      INTO v_stale_released
      FROM (
        SELECT
          a.prospect_id,
          p.business_name,
          a.summary,
          a.created_at,
          p.assigned_to,
          p.status
        FROM public.prospect_activity a
        JOIN public.prospects p ON p.id = a.prospect_id
        WHERE a.summary LIKE 'Released as stale%'
          AND a.created_at >= now() - interval '7 days'
        ORDER BY a.created_at DESC
        LIMIT 50
      ) s;
  END IF;

  RETURN jsonb_build_object(
    'today', v_today,
    'from', v_from,
    'to', v_to,
    'today_by_person', v_today_stats,
    'range_by_person', v_range_stats,
    'streak', v_streak,
    'skipped_today', to_jsonb(v_skipped),
    'handoff_notes', v_handoff_notes,
    'stale_released', v_stale_released
  );
END;
$$;
REVOKE ALL ON FUNCTION public.hq_sales_activity_summary(date, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hq_sales_activity_summary(date, date) TO authenticated, service_role;
