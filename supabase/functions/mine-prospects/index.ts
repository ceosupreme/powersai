import { guardEdgeRequest } from '../_shared/auth-guard.ts';
// mine-prospects — Lane A of The Miner. Operator-triggered (button only; no
// cron in this phase). Queries Google Places v1 Text Search for a niche + city,
// filters to real operating businesses, upserts public.prospects (dedupe on
// place_id) and writes one public.miner_runs row per action.
//
// Auth: OPTIONS answered before any auth work; verify_jwt=false at the gateway
// with the full chain enforced in code (bearer -> getClaims -> operator/admin).
//
// Places key: GOOGLE_PLACES_API_KEY — the same secret gbp-resolve-place,
// map-pack-run, gbp-sync-* and search-google-place already use.

import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3.23.8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const Body = z.object({
  mode: z.enum(['no_website', 'checkup']).optional(),
  niche: z.string().trim().min(1).max(80).optional(),
  city: z.string().trim().min(1).max(120).optional(),
  max_results: z.number().int().min(10).max(40).default(20),
  trades: z.array(z.string().trim().min(1).max(80)).min(1).max(30).optional(),
  towns: z.array(z.string().trim().min(1).max(80)).min(1).max(30).optional(),
  allow_over_cap: z.boolean().default(false),
});

const MIN_REVIEWS = 3;
const NO_WEBSITE_MIN_REVIEWS = 5;
const LISTED_TRADES = new Set([
  'general contractor', 'remodeling', 'flooring', 'painting', 'roofing',
  'landscaping', 'house cleaning', 'moving', 'auto detailing', 'auto repair',
  'handyman', 'fencing', 'concrete', 'tree service', 'pressure washing',
]);

const last10 = (phone: string | null | undefined): string | null => {
  const digits = (phone ?? '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : null;
};

const computeNoWebsiteFit = (rating: number | null, reviews: number, trade: string): number => {
  let score = 50;
  if ((rating ?? 0) >= 4.5 && reviews >= 20) score = 90;
  else if ((rating ?? 0) >= 4.0 && reviews >= 5) score = 70;
  if (LISTED_TRADES.has(trade.trim().toLowerCase())) score += 5;
  return score;
};

Deno.serve(async (req) => {
  const __authDenied = await guardEdgeRequest(req, 'mine-prospects');
  if (__authDenied) return __authDenied;

  // ── CORS preflight, before ANY auth work ──────────────────────────────
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  // ── In-code auth chain ────────────────────────────────────────────────
  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return json({ error: 'missing_auth' }, 401);
  const token = authHeader.slice('Bearer '.length).trim();

  const userClient = createClient(SUPABASE_URL, ANON, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: claimsRes, error: claimsErr } = await userClient.auth.getClaims(token);
  const userId = claimsRes?.claims?.sub as string | undefined;
  if (claimsErr || !userId) return json({ error: 'unauthorized' }, 401);

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
  const { data: roles, error: roleErr } = await admin
    .from('user_roles')
    .select('role')
    .eq('user_id', userId);
  if (roleErr) return json({ error: roleErr.message }, 500);
  const isAdmin = (roles ?? []).some((r: { role: string }) => r.role === 'admin');
  if (!isAdmin) return json({ error: 'forbidden' }, 403);

  // ── Input ─────────────────────────────────────────────────────────────
  let raw: unknown = {};
  try { raw = await req.json(); } catch { /* empty */ }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const { niche, city, max_results, trades, towns, allow_over_cap } = parsed.data;
  const mode = parsed.data.mode ?? (trades?.length ? 'no_website' : 'checkup');

  const apiKey = (Deno.env.get('GOOGLE_PLACES_API_KEY') || '').replace(/[^\x20-\x7E]/g, '').trim();
  if (!apiKey) return json({ error: 'GOOGLE_PLACES_API_KEY not configured' }, 500);

  // Monthly Google search cap check
  const { data: capRow } = await admin
    .from('sales_settings')
    .select('value')
    .eq('key', 'google_search_monthly_cap')
    .maybeSingle();
  const cap = Number(capRow?.value ?? 900) || 900;

  const nowPt = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
  const monthStartIso = new Date(Date.UTC(nowPt.getFullYear(), nowPt.getMonth(), 1, 8, 0, 0)).toISOString();
  const { data: monthRuns } = await admin
    .from('miner_runs')
    .select('searches_used')
    .gte('created_at', monthStartIso);
  const usedThisMonth = (monthRuns ?? []).reduce((s: number, r: any) => s + Number(r.searches_used ?? 0), 0);

  if (mode === 'no_website') {
    if (!trades?.length || !towns?.length) {
      return json({ error: 'Pick at least one trade and one town.' }, 400);
    }
    const estimatedMax = trades.length * towns.length * 3;
    if (!allow_over_cap && usedThisMonth + estimatedMax > cap) {
      return json({
        error: `This run could use up to ${estimatedMax} searches (${usedThisMonth} of ${cap} used this month). Tick "Go past the free amount" to continue.`,
        code: 'monthly_cap_exceeded',
        used_this_month: usedThisMonth,
        cap,
      }, 400);
    }

    const { data: run, error: runErr } = await admin
      .from('miner_runs')
      .insert({
        mode: 'no_website',
        niche: trades.join(', ').slice(0, 120),
        city: towns.join(', ').slice(0, 120),
        requested: estimatedMax,
        status: 'running',
        triggered_by: userId,
      })
      .select('id')
      .single();
    if (runErr || !run) return json({ error: runErr?.message ?? 'run_insert_failed' }, 500);
    const runId = run.id as string;

    const failNoWeb = async (message: string, searchesUsed: number) => {
      await admin
        .from('miner_runs')
        .update({ status: 'failed', error: message.slice(0, 500), searches_used: searchesUsed, finished_at: new Date().toISOString() })
        .eq('id', runId);
      return json({ error: message, miner_run_id: runId, searches_used: searchesUsed }, 502);
    };

    let searchesUsed = 0;
    try {
      // Preload existing place_ids and last-10 phone digits (prospects + contact_points)
      const existingPlaceIds = new Set<string>();
      const existingPhones = new Set<string>();
      for (let from = 0; ; from += 1000) {
        const { data: pRows } = await admin.from('prospects').select('place_id,phone').range(from, from + 999);
        for (const r of pRows ?? []) {
          if (r.place_id) existingPlaceIds.add(String(r.place_id));
          const p10 = last10(r.phone);
          if (p10) existingPhones.add(p10);
        }
        if ((pRows ?? []).length < 1000) break;
      }
      for (let from = 0; ; from += 1000) {
        const { data: cpRows } = await admin.from('contact_points').select('value').eq('kind', 'phone').range(from, from + 999);
        for (const r of cpRows ?? []) {
          const p10 = last10(r.value);
          if (p10) existingPhones.add(p10);
        }
        if ((cpRows ?? []).length < 1000) break;
      }

      let found = 0;
      let kept = 0;
      let skippedHasWebsite = 0;
      let skippedDuplicate = 0;
      const prospectIds: string[] = [];

      const fieldMask = [
        'places.id',
        'places.displayName',
        'places.formattedAddress',
        'places.nationalPhoneNumber',
        'places.websiteUri',
        'places.rating',
        'places.userRatingCount',
        'places.businessStatus',
        'places.primaryType',
        'places.types',
        'places.googleMapsUri',
        'places.regularOpeningHours',
        'nextPageToken',
      ].join(',');

      for (const trade of trades) {
        for (const town of towns) {
          const textQuery = `${trade} in ${town}, CA`;
          let pageToken: string | undefined;
          for (let page = 0; page < 3; page++) {
            const reqBody: Record<string, unknown> = { textQuery, pageSize: 20 };
            if (pageToken) reqBody.pageToken = pageToken;
            searchesUsed += 1;
            const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Goog-Api-Key': apiKey,
                'X-Goog-FieldMask': fieldMask,
              },
              body: JSON.stringify(reqBody),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
              return await failNoWeb(String(data?.error?.message ?? `places_http_${res.status}`), searchesUsed);
            }

            const places: any[] = Array.isArray(data?.places) ? data.places : [];
            found += places.length;

            for (const p of places) {
              if (p?.businessStatus !== 'OPERATIONAL') continue;
              if (p?.websiteUri) {
                skippedHasWebsite += 1;
                continue;
              }
              const phone = p?.nationalPhoneNumber ?? null;
              const p10 = last10(phone);
              const reviews = Number(p?.userRatingCount ?? 0);
              if (!phone || !p10 || reviews < NO_WEBSITE_MIN_REVIEWS) continue;

              const placeId = p?.id ?? null;
              if ((placeId && existingPlaceIds.has(placeId)) || existingPhones.has(p10)) {
                skippedDuplicate += 1;
                continue;
              }

              const fitScore = computeNoWebsiteFit(p?.rating ?? null, reviews, trade);
              const { data: ins, error: insErr } = await admin
                .from('prospects')
                .insert({
                  source: 'places',
                  lead_type: 'no_website',
                  status: 'new',
                  niche: trade,
                  city: town,
                  business_name: p?.displayName?.text ?? 'Unknown business',
                  place_id: placeId,
                  phone,
                  rating: p?.rating ?? null,
                  review_count: reviews,
                  fit_score: fitScore,
                  source_url: p?.googleMapsUri ?? null,
                  found_by: 'Find leads: no website',
                  miner_run_id: runId,
                  snapshot: {
                    place_id: placeId,
                    displayName: p?.displayName ?? null,
                    formattedAddress: p?.formattedAddress ?? null,
                    nationalPhoneNumber: phone,
                    rating: p?.rating ?? null,
                    userRatingCount: reviews,
                    businessStatus: p?.businessStatus ?? null,
                    primaryType: p?.primaryType ?? null,
                    types: p?.types ?? null,
                    googleMapsUri: p?.googleMapsUri ?? null,
                    regularOpeningHours: p?.regularOpeningHours ?? null,
                    text_query: textQuery,
                  },
                })
                .select('id')
                .single();

              if (insErr || !ins?.id) {
                console.error('[mine-prospects] no_website insert failed', insErr?.message);
                continue;
              }
              if (placeId) existingPlaceIds.add(placeId);
              existingPhones.add(p10);
              kept += 1;
              prospectIds.push(ins.id as string);
            }

            pageToken = typeof data?.nextPageToken === 'string' && data.nextPageToken ? data.nextPageToken : undefined;
            if (!pageToken) break;
          }
        }
      }

      await admin
        .from('miner_runs')
        .update({
          found,
          kept,
          searches_used: searchesUsed,
          status: 'complete',
          finished_at: new Date().toISOString(),
        })
        .eq('id', runId);

      return json({
        ok: true,
        mode: 'no_website',
        miner_run_id: runId,
        found,
        kept,
        skipped_has_website: skippedHasWebsite,
        skipped_duplicate: skippedDuplicate,
        searches_used: searchesUsed,
        used_this_month: usedThisMonth + searchesUsed,
        cap,
        prospect_ids: prospectIds,
      });
    } catch (e) {
      return await failNoWeb((e as Error).message ?? 'unknown_error', searchesUsed);
    }
  }

  if (!niche || !city) return json({ error: 'Pick a niche and a city' }, 400);

  const { data: typeRow } = await admin
    .from('project_types')
    .select('id,label')
    .eq('id', niche)
    .maybeSingle();
  if (!typeRow) return json({ error: 'unknown_niche' }, 400);

  // ── Run row ───────────────────────────────────────────────────────────
  const { data: run, error: runErr } = await admin
    .from('miner_runs')
    .insert({
      mode: 'checkup',
      niche,
      city,
      requested: max_results,
      status: 'running',
      triggered_by: userId,
    })
    .select('id')
    .single();
  if (runErr || !run) return json({ error: runErr?.message ?? 'run_insert_failed' }, 500);
  const runId = run.id as string;

  const fail = async (message: string) => {
    await admin
      .from('miner_runs')
      .update({ status: 'failed', error: message.slice(0, 500), finished_at: new Date().toISOString() })
      .eq('id', runId);
    return json({ error: message, miner_run_id: runId }, 502);
  };

  try {
    const textQuery = `${(typeRow as { label: string }).label} in ${city}`;
    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': [
          'places.id',
          'places.displayName',
          'places.formattedAddress',
          'places.nationalPhoneNumber',
          'places.websiteUri',
          'places.rating',
          'places.userRatingCount',
          'places.businessStatus',
          'places.primaryType',
          'places.types',
        ].join(','),
      },
      body: JSON.stringify({ textQuery, maxResultCount: Math.min(20, max_results) }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return await fail(String(data?.error?.message ?? `places_http_${res.status}`));
    }

    const places: any[] = Array.isArray(data?.places) ? data.places : [];
    const found = places.length;

    const kept = places
      .filter((p) => p?.businessStatus === 'OPERATIONAL')
      .filter((p) => Number(p?.userRatingCount ?? 0) >= MIN_REVIEWS)
      .slice(0, max_results);

    let inserted = 0;
    const prospectIds: string[] = [];

    for (const p of kept) {
      const row = {
        source: 'places',
        niche,
        city,
        business_name: p?.displayName?.text ?? 'Unknown business',
        place_id: p?.id ?? null,
        phone: p?.nationalPhoneNumber ?? null,
        website: p?.websiteUri ?? null,
        rating: p?.rating ?? null,
        review_count: p?.userRatingCount ?? null,
        miner_run_id: runId,
        snapshot: {
          place_id: p?.id ?? null,
          displayName: p?.displayName ?? null,
          formattedAddress: p?.formattedAddress ?? null,
          nationalPhoneNumber: p?.nationalPhoneNumber ?? null,
          websiteUri: p?.websiteUri ?? null,
          rating: p?.rating ?? null,
          userRatingCount: p?.userRatingCount ?? null,
          businessStatus: p?.businessStatus ?? null,
          primaryType: p?.primaryType ?? null,
          types: p?.types ?? null,
          text_query: textQuery,
        },
      };

      // Dedupe is a PARTIAL unique index (place_id WHERE place_id IS NOT NULL),
      // which Postgres cannot infer as an ON CONFLICT arbiter from PostgREST's
      // upsert. So: look up by place_id, then update or insert explicitly.
      let existingId: string | null = null;
      let existingStatus: string | null = null;
      if (row.place_id) {
        const { data: found } = await admin
          .from('prospects')
          .select('id,status')
          .eq('place_id', row.place_id)
          .maybeSingle();
        existingId = (found?.id as string) ?? null;
        existingStatus = (found?.status as string) ?? null;
      }

      if (existingId) {
        const { error: updErr } = await admin
          .from('prospects')
          .update({ ...row, status: undefined })
          .eq('id', existingId);
        if (updErr) {
          console.error('[mine-prospects] update failed', updErr.message);
          continue;
        }
        inserted += 1;
        if (existingStatus === 'new') prospectIds.push(existingId);
      } else {
        const { data: ins, error: insErr } = await admin
          .from('prospects')
          .insert(row)
          .select('id')
          .single();
        if (insErr || !ins?.id) {
          console.error('[mine-prospects] insert failed', insErr?.message);
          continue;
        }
        inserted += 1;
        prospectIds.push(ins.id as string);
      }
    }

    await admin
      .from('miner_runs')
      .update({
        found,
        kept: inserted,
        searches_used: 1,
        status: 'complete',
        finished_at: new Date().toISOString(),
      })
      .eq('id', runId);

    return json({
      ok: true,
      mode: 'checkup',
      miner_run_id: runId,
      found,
      kept: inserted,
      searches_used: 1,
      prospect_ids: prospectIds,
    });
  } catch (e) {
    return await fail((e as Error).message ?? 'unknown_error');
  }
});