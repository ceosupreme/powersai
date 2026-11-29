import { useEffect,useMemo,useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card,CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { salesRpc,useSalesActivitySummary,useSalesSettings,useWrongPhones } from '@/hooks/useSalesDesk';
import type { Prospect } from '@/hooks/useProspects';
import { TOP_LEAD_REASON,todayPacific,topLeads } from '@/lib/leads';
import { LeadScripts } from './LeadScripts';
import { SalesContactActions } from './SalesContactActions';
import { FirstDayChecklist, useFirstDayChecklist } from './FirstDayChecklist';
import { HelpTip } from '@/components/help/HelpTip';
import { HELP_KEYS } from '@/config/helpKeys';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { HelpCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
export function MyNextLead({leads,names,onOpen}:{leads:Prospect[];names:Record<string,string>;onOpen:(p:Prospect)=>void}) {
  const {user,profile}=useAuth();const {data:settings,isError}=useSalesSettings();const {data:summary}=useSalesActivitySummary();
  const [showChecklist,setShowChecklist]=useState(false);const {resetAll}=useFirstDayChecklist();
  const qc=useQueryClient();const {data:wrong=[]}=useWrongPhones();
  const noWayToReach=(p:Prospect)=>wrong.some(w=>w.prospect_id===p.id&&w.value.replace(/\D/g,'').endsWith((p.phone ?? '').replace(/\D/g,'').slice(-10)))&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email ?? '');
  const [now,setNow]=useState(new Date());const today=todayPacific(now);
  const key=`sales-skips:${user?.id}:${today}`;
  const [skipped,setSkipped]=useState<Set<string>>(()=>new Set(JSON.parse(sessionStorage.getItem(key) ?? '[]')));
  const [selected,setSelected]=useState<string|null>(null);const [holder,setHolder]=useState<string|null>(null);const [blocked,setBlocked]=useState<Set<string>>(new Set());
  const skipsToday=useMemo(()=>new Set([...skipped,...(summary?.skipped_today ?? [])]),[skipped,summary?.skipped_today]);
  const queue=useMemo(()=>topLeads(leads.filter(p=>!blocked.has(p.id)&&!noWayToReach(p)),today,{me:user?.id,limit:leads.length,now,skipped:skipsToday}),[leads,today,user?.id,now,skipsToday,blocked,wrong]);
  const next=queue.find(q=>q.lead.id===selected) ?? queue[0];const lead=next?.lead;
  useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),20000);return()=>clearInterval(timer);},[]);
  useEffect(()=>{setBlocked(new Set());},[now]);
  useEffect(()=>{if(!lead || !user)return;let cancelled=false;
    void salesRpc('hq_lead_claim',{p_prospect_id:lead.id}).then(claim=>{if(cancelled){if(claim.claimed)void salesRpc('hq_lead_release',{p_prospect_id:lead.id});return;}if(claim.claimed){setSelected(lead.id);setHolder(null);}else{setHolder(claim.working_by);setBlocked(old=>new Set([...old,lead.id]));setSelected(null);}}).catch(e=>toast({title:'Could not hold lead',description:e.message,variant:'destructive'}));
    return()=>{cancelled=true;void salesRpc('hq_lead_release',{p_prospect_id:lead.id}).catch(()=>{});};
  },[lead?.id,user?.id]);
  const skip=async()=>{if(!lead)return;try{await salesRpc('hq_lead_release',{p_prospect_id:lead.id});const {error}=await supabase.from('prospect_activity').insert({prospect_id:lead.id,kind:'note',summary:'Skipped until tomorrow',created_by:user?.id});if(error)throw error;const updated=new Set(skipped);updated.add(lead.id);setSkipped(updated);sessionStorage.setItem(key,JSON.stringify([...updated]));setSelected(null);void qc.invalidateQueries({queryKey:['sales-activity']});}catch(e){toast({title:'Could not skip',description:e instanceof Error?e.message:'Try again.',variant:'destructive'});}};
  const myToday=summary?.today_by_person.find(r=>r.user_id===user?.id);
  const stats=[['Dials',myToday?.dials ?? 0],['Conversations',myToday?.conversations ?? 0],['Preview yeses',myToday?.preview_yeses ?? 0],['Intro calls',myToday?.intro_booked ?? 0],['Closes',myToday?.pending_closes ?? 0]];
  const streak=summary?.streak ?? 0;
  if(!settings)return <p role={isError?'alert':'status'}>{isError?'Sales settings could not be loaded.':'Loading sales settings…'}</p>;
  const hours=lead?.snapshot?.regularOpeningHours as {weekdayDescriptions?:string[]}|undefined;
  const handoff=lead ? summary?.handoff_notes?.[lead.id] : undefined;
  const isOutOfTries=!!(lead?.out_of_tries_at && lead?.next_try_at && Date.parse(lead.next_try_at)>now.getTime());
  return <div className="space-y-5">
    <div className="flex items-center justify-between gap-2">
      <div className="grid grid-cols-2 sm:grid-cols-6 border-y divide-x py-3 flex-1">{[...stats,['Day streak',streak]].map(([label,n])=><div key={label} className="min-w-0 px-3 py-1"><p className="text-xl font-semibold tabular-nums">{n}</p><p className="text-xs text-muted-foreground break-words">{label}</p></div>)}</div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-10 w-10 shrink-0" aria-label="First day help"><HelpCircle className="h-4 w-4" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={()=>setShowChecklist(true)}>Show me again</DropdownMenuItem>
          <DropdownMenuItem onSelect={()=>{void resetAll();setShowChecklist(true);}}>Reset first-day checklist</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <FirstDayChecklist settings={settings} forceShow={showChecklist} onDoneShowing={()=>setShowChecklist(false)} />
    {holder&&<div className="space-y-2"><p role="status">{names[holder] ?? 'Someone else'} is on it.</p><HelpTip helpKey={HELP_KEYS.salesHold} title="Temporary hold">When someone opens a lead in My next lead, HQ holds it for 30 minutes so two people do not call the same business at once.</HelpTip></div>}
    {!lead?<p className="py-12 text-center text-muted-foreground">No lead is due right now.</p>:<Card className="max-w-2xl"><CardContent className="p-4 sm:p-6 space-y-5"><header className="space-y-2"><Badge variant="outline">{TOP_LEAD_REASON[next.reason]}</Badge><h2 className="text-2xl font-semibold break-words">{lead.business_name}</h2><p>{lead.contact_name || 'Owner name not on file'}{lead.city?` · ${lead.city}`:''}</p>
    {handoff && <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm">{handoff.summary}</div>}
    <p className="text-sm text-muted-foreground">{isOutOfTries?'Out of tries':`Try ${(lead.attempt_count ?? 0)+1} of ${settings.cadence.max_tries}`}{lead.next_try_at?` · Callback due ${new Date(lead.next_try_at).toLocaleString('en-US',{timeZone:lead.time_zone || 'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}`:''}</p>
    {isOutOfTries ? <HelpTip helpKey={HELP_KEYS.salesOutOfTries} title="Out of tries">After 4 failed tries, a lead rests for 60 days so we do not burn the number. Preview leads never rest.</HelpTip> : (lead.attempt_count ?? 0) === 1 ? <HelpTip helpKey={HELP_KEYS.salesTryCount} title="Try 2 of 4">Leave a short voicemail only on try 2. Other failed tries rotate to a different time of day.</HelpTip> : null}
    {hours?.weekdayDescriptions?.length?<details><summary className="text-sm cursor-pointer">Google listing hours</summary><p className="whitespace-pre-wrap text-sm">{hours.weekdayDescriptions.join('\n')}</p></details>:<p className="text-xs text-muted-foreground">Google listing hours not available.</p>}</header>
    <LeadScripts compact lead={lead} rep={profile?.full_name || 'Your rep'} settings={settings} />
    <SalesContactActions key={lead.id} lead={lead} settings={settings} rep={profile?.full_name || 'Your rep'} onSaved={()=>setSelected(null)} />
    <div className="flex gap-2"><Button variant="outline" className="h-11 flex-1" onClick={()=>onOpen(lead)}>Lead details</Button><Button variant="ghost" className="h-11" onClick={()=>void skip()}>Skip</Button></div></CardContent></Card>}
  </div>;
}