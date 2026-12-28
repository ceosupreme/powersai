import { useMemo } from 'react';
import { salesCatalog, pricedScripts, OFFER_PREFIX } from '@/lib/salesCatalog';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { LeadResult, LeadScript, SalesSettings } from '@/lib/leads';
const db = supabase as any;
export async function salesRpc(name: string, args: Record<string, unknown> = {}) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw error;
  return data;
}
export function useSalesSettings() {
  return useQuery({ queryKey: ['sales-settings'], queryFn: async (): Promise<SalesSettings> => {
    const { data,error } = await supabase.from('sales_settings').select('key,value'); if(error) throw error;
    const rows = Object.fromEntries((data ?? []).map(r=>[r.key,r.value]));
    if (!rows.cadence || !rows.pay || typeof rows.mailing_address !== 'string') throw new Error('Sales settings are not ready.');
    return rows as unknown as SalesSettings;
  }, refetchInterval:20000 });
}
export function useSalesScripts() {
  const catalog=useSalesPackages();
  const scripts=useQuery({queryKey:['sales-scripts'],queryFn:async ():Promise<LeadScript[]>=>{
    const {data,error}=await supabase.from('outreach_templates').select('id,name,body,subject,channel,lead_type,step')
      .eq('category','sales_desk').eq('is_active',true).not('lead_type','is',null).not('step','is',null).order('sort_order');
    if(error)throw error;return data ?? [];
  }});
  const data=useMemo(()=>catalog.data && scripts.data ? pricedScripts(scripts.data,catalog.data) : undefined,[catalog.data,scripts.data]);
  return {...scripts,data,isLoading:catalog.isLoading||scripts.isLoading,isError:catalog.isError||scripts.isError};
}
export function useSalesPackages() {
  return useQuery({queryKey:['sales-packages'],refetchInterval:30000,staleTime:15000,queryFn:async()=>{
    const [catalog,internal]=await Promise.all([
      supabase.from('starter_packages').select('id,slug,name,price,price_note,tagline,items,published').eq('published',true).order('sort_order'),
      supabase.from('sales_settings').select('key,value,updated_at').like('key',OFFER_PREFIX+'%'),
    ]);
    if(catalog.error) throw catalog.error;
    if(internal.error) throw internal.error;
    return salesCatalog(catalog.data ?? [],internal.data ?? []);
  }});
}
export function useSalesDeals(companyId:string|null) {
  return useQuery({queryKey:['sales-deals',companyId],enabled:!!companyId,queryFn:async()=>{
    const {data,error}=await supabase.from('crm_deals').select('id,title,stage').eq('company_id',companyId ?? '').eq('archived',false);
    if(error)throw error;return data ?? [];
  }});
}
export interface SalesPersonCounts {
  user_id: string;
  dials: number;
  conversations: number;
  preview_yeses: number;
  intro_booked: number;
  pending_closes: number;
  won: number;
}
export interface StaleReleasedRow {
  prospect_id: string;
  business_name: string;
  summary: string;
  created_at: string;
  assigned_to: string | null;
  status: string;
}
export interface SalesActivitySummary {
  today: string;
  from: string;
  to: string;
  today_by_person: SalesPersonCounts[];
  range_by_person: SalesPersonCounts[];
  streak: number;
  skipped_today: string[];
  handoff_notes: Record<string, { summary: string; created_at: string }>;
  stale_released: StaleReleasedRow[];
}
export function useSalesActivitySummary(from?: string, to?: string) {
  return useQuery({
    queryKey: ['sales-activity', from ?? 'week', to ?? 'today'],
    refetchInterval: 20000,
    queryFn: async (): Promise<SalesActivitySummary> => {
      const args: Record<string, unknown> = {};
      if (from) args.p_from = from;
      if (to) args.p_to = to;
      return await salesRpc('hq_sales_activity_summary', args);
    },
  });
}
export function useWrongPhones() {
  return useQuery({queryKey:['wrong-phones'],queryFn:async()=>{
    const {data,error}=await supabase.from('contact_points').select('prospect_id,value').eq('kind','phone').eq('is_wrong',true);
    if(error)throw error;return data ?? [];
  }});
}
export function useSalesActions() {
  const qc=useQueryClient();
  const invalidate=()=>Promise.all(['prospects','prospect_activity','sales-activity','wrong-phones','agent-desk','agent-handoffs','waiting-on-me','crm'].map(k=>qc.invalidateQueries({queryKey:[k]})));
  const result=useMutation({mutationFn:({id,result,details}:{id:string;result:LeadResult;details:Record<string,unknown>})=>salesRpc('hq_lead_log_result',{p_prospect_id:id,p_result:result,p_details:details}),onSuccess:invalidate});
  const action=useMutation({mutationFn:({name,args}:{name:string;args:Record<string,unknown>})=>salesRpc(name,args),onSuccess:invalidate});
  return {result,action,invalidate};
}
