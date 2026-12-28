import { validAmounts,priceText } from '@/lib/salesCatalog';
import { useEffect,useState,useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSalesActions,useSalesPackages,useSalesSettings,useSalesDeals } from '@/hooks/useSalesDesk';
import type { Prospect } from '@/hooks/useProspects';
import { INTRO_CALL_LABELS,PAY_LABELS,PREVIEW_ANSWER_LABELS,friendlyTime,salesPay,zonedInputToIso,type PayLevel } from '@/lib/leads';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { LeadScripts } from './LeadScripts';
import { SalesContactActions } from './SalesContactActions';
export function LeadSalesDetails({lead,names,lastActor}:{lead:Prospect;names:Record<string,string>;lastActor?:string|null}) {
  const {isAdmin,profile}=useAuth();const {data:settings}=useSalesSettings();const {data:packages=[]}=useSalesPackages();const actions=useSalesActions();
  const {data:deals=[]}=useSalesDeals(lead.promoted_company_id);const [dealId,setDealId]=useState('');
  const [preview,setPreview]=useState('');const [pkg,setPkg]=useState('');const [setup,setSetup]=useState('');const [monthly,setMonthly]=useState('');
  const [level,setLevel]=useState<PayLevel>('rep_alone');const [closer,setCloser]=useState('');const [cancel,setCancel]=useState('');const [refund,setRefund]=useState('');const [refundNote,setRefundNote]=useState('');
  const quote=lead.pending_close?.quote;
  const savedQuote=validAmounts(quote) ? quote : null;
  const pendingId=String(lead.pending_close?.package_id ?? '');
  const initialized=useRef('');
  useEffect(()=>{setPreview(lead.preview_link ?? '');},[lead.preview_link]);
  useEffect(()=>{
    setPkg(lead.won_package_id || pendingId);
    setSetup(lead.won_setup_amount == null?'':String(lead.won_setup_amount));
    setMonthly(lead.won_monthly_amount==null?'':String(lead.won_monthly_amount));
    setLevel(lead.pay_level ?? 'rep_alone');
    setCloser(lead.closed_by || String(lead.pending_close?.closed_by ?? '') || lead.preview_by || lead.booked_by || lead.brought_by || '');
    initialized.current='';
  },[lead.id,lead.won_confirmed_at,pendingId,lead.pending_close?.at]);
  useEffect(()=>{
    if(!pkg || lead.won_confirmed_at || initialized.current===pkg)return;
    const amounts=pkg===pendingId && savedQuote ? savedQuote : packages.find(p=>p.id===pkg && !p.custom);
    if(!amounts)return;
    if(!savedQuote && !amounts.setup && !amounts.monthly){setSetup('');setMonthly('');}
    else{setSetup(String(amounts.setup));setMonthly(String(amounts.monthly));}
    initialized.current=pkg;
  },[pkg,packages,lead.won_confirmed_at,savedQuote,pendingId]);
  const run=async(name:string,args:Record<string,unknown>)=>{try{await actions.action.mutateAsync({name,args:{p_prospect_id:lead.id,...args}});toast({title:'Saved'});}catch(e){toast({title:'Could not save',description:e instanceof Error?e.message:'Try again.',variant:'destructive'});}};
  if(!settings)return <p>Loading sales details…</p>;
  const pay=salesPay(Number(setup||0),Number(monthly||0),level,settings,lead.won_confirmed_at,lead.client_cancelled_at,Number(lead.refund_amount||0));
  return <section className="space-y-4 border-t pt-4"><SalesContactActions lead={lead} settings={settings} rep={profile?.full_name || 'Your rep'} />
    <p className="text-sm font-medium">{lead.out_of_tries_at && lead.next_try_at && Date.parse(lead.next_try_at)>Date.now()?'Out of tries':`Try ${(lead.attempt_count ?? 0)+1} of ${settings.cadence.max_tries}`}</p>
    {lead.working_by && lead.working_until && Date.parse(lead.working_until)>Date.now()&&<p className="text-sm">{names[lead.working_by] ?? 'Someone'} is on it until {new Date(lead.working_until).toLocaleTimeString()}.</p>}
    <LeadScripts lead={lead} settings={settings} rep={profile?.full_name || 'Your rep'} />
    <div className="grid grid-cols-2 gap-3 text-sm">{[['Brought by',lead.brought_by],['Preview by',lead.preview_by],['Booked by',lead.booked_by],['Closed by',lead.closed_by],['Last action',lastActor]].map(([label,id])=><div key={label}><p className="text-xs text-muted-foreground">{label}</p><p>{id?names[id] ?? 'Team member':'—'}</p></div>)}</div>
    {lead.preview_answers&&<details open><summary className="font-medium">Preview answers</summary><dl className="space-y-2 pt-2 text-sm">{Object.entries(lead.preview_answers).filter(([k])=>!['request_key','confirmed'].includes(k)).map(([k,v])=><div key={k}><dt className="text-muted-foreground">{PREVIEW_ANSWER_LABELS[k] ?? k.replace(/_/g,' ')}</dt><dd className="break-words">{k==='promised_at'&&typeof v==='string'&&v?friendlyTime(v,lead.time_zone || 'America/Los_Angeles'):k==='text_ok'?(v?'Yes':'No'):String(v)}</dd></div>)}</dl></details>}
    {lead.preview_by&&<div className="space-y-2"><Label htmlFor="sales-preview">Preview link</Label>{isAdmin?<><Input id="sales-preview" value={preview} onChange={e=>setPreview(e.target.value)} placeholder="https://" /><Button disabled={!preview||actions.action.isPending} onClick={()=>void run('hq_lead_set_preview_link',{p_link:preview})}>Save preview link</Button></>:lead.preview_link?<a href={lead.preview_link} target="_blank" rel="noreferrer" className="text-primary underline">Open preview</a>:<p className="text-sm text-muted-foreground">Waiting on Sean's preview link.</p>}</div>}
    {lead.intro_call&&<details open><summary className="font-medium">Intro call</summary><dl className="space-y-2 text-sm pt-2">{Object.entries(lead.intro_call).filter(([k])=>!['request_key','confirmed','text_ok'].includes(k)).map(([k,v])=><div key={k}><dt className="text-muted-foreground">{INTRO_CALL_LABELS[k] ?? k.replace(/_/g,' ')}</dt><dd className="break-words">{String(v)}</dd></div>)}</dl></details>}
    {isAdmin&&<details open={!!lead.pending_close || lead.status==='won'} className="border-t pt-4"><summary className="font-semibold cursor-pointer">{lead.pending_close?'Pending close — confirm Won':'Won and rep pay'}</summary><div className="space-y-3 pt-3">
      {lead.pending_close&&<p className="text-sm">Client email: {String(lead.pending_close.client_email ?? '')}</p>}
      {savedQuote&&<div className="rounded-lg bg-muted p-3 text-sm"><strong>Rep’s recorded quote</strong>
        <p>{String((quote as Record<string,unknown>).name ?? '')} · {priceText(savedQuote.setup,savedQuote.monthly)}</p>
        <p>{String((quote as Record<string,unknown>).terms ?? '')}</p>
        {Array.isArray((quote as Record<string,unknown>).items)&&<p>{((quote as Record<string,unknown>).items as unknown[]).map(String).join(' · ')}</p>}
        <p>Check against the written agreement before confirming.</p>
      </div>}
      <Label htmlFor="sales-package">Package</Label><select id="sales-package" value={pkg} onChange={e=>{initialized.current='';setPkg(e.target.value);if(!lead.won_confirmed_at){setSetup('');setMonthly('');}}} className="h-11 w-full border rounded-md bg-background px-3"><option value="">Choose package</option>{packages.filter(p=>!p.custom).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="sales-setup">Setup / one-time amount</Label><Input id="sales-setup" type="number" min="0" value={setup} onChange={e=>setSetup(e.target.value)} /></div><div><Label htmlFor="sales-monthly">Monthly amount</Label><Input id="sales-monthly" type="number" min="0" value={monthly} onChange={e=>setMonthly(e.target.value)} /></div></div>
      <Label htmlFor="sales-pay">Pay level</Label><select id="sales-pay" value={level} onChange={e=>setLevel(e.target.value as PayLevel)} className="h-11 w-full border rounded-md bg-background px-3">{Object.entries(PAY_LABELS).map(([v,l])=><option key={v} value={v}>{l} · {settings.pay[v as PayLevel]}%</option>)}</select>
      <Label htmlFor="sales-closer">Rep paid on this deal</Label><p className="text-xs text-muted-foreground">The person who earns the pay, even when Sean finished the sale. Pick Sean only for his own deals; those pay 0%.</p><select id="sales-closer" value={closer} onChange={e=>setCloser(e.target.value)} className="h-11 w-full border rounded-md bg-background px-3"><option value="">Choose person</option>{Object.entries(names).map(([id,n])=><option key={id} value={id}>{n}</option>)}</select>
      <p className="text-sm">Expected pay over {settings.pay.months} months: ${pay.expected.toFixed(2)}</p>
      {lead.won_confirmed_at&&<p className="text-sm">Estimated pay due so far: ${pay.accrued.toFixed(2)} · {pay.months} active months, less refunds. Verify client payments before paying.</p>}
      {deals.length>1&&<><Label htmlFor="sales-deal">Linked CRM deal</Label><select id="sales-deal" value={dealId} onChange={e=>setDealId(e.target.value)} className="h-11 w-full border rounded-md bg-background px-3"><option value="">Choose the matching deal</option>{deals.map(d=><option key={d.id} value={d.id}>{d.title}</option>)}</select></>}
      <Button className="h-12 w-full" disabled={!pkg||!closer||setup===''||monthly===''||actions.action.isPending||(deals.length>1&&!dealId)} onClick={()=>void run('hq_lead_confirm_won',{p_package_id:pkg,p_setup:Number(setup),p_monthly:Number(monthly),p_pay_level:level,p_closed_by:closer,p_deal_id:dealId || (deals.length===1?deals[0].id:null)})}>{lead.won_confirmed_at?'Save confirmed sale':'Confirm Won'}</Button>
      {lead.won_confirmed_at&&<><Label htmlFor="sales-cancel">Client cancelled on</Label><Input id="sales-cancel" type="date" value={cancel} onChange={e=>setCancel(e.target.value)} /><Button variant="outline" disabled={!cancel} onClick={()=>void run('hq_lead_mark_cancelled',{p_at:zonedInputToIso(`${cancel}T00:00`,'America/Los_Angeles')})}>Mark cancelled</Button><Label htmlFor="sales-refund">Refund amount</Label><Input id="sales-refund" type="number" min="0" value={refund} onChange={e=>setRefund(e.target.value)} /><Label htmlFor="sales-refund-note">Refund note</Label><Input id="sales-refund-note" value={refundNote} onChange={e=>setRefundNote(e.target.value)} /><Button variant="outline" disabled={!refund||!refundNote} onClick={()=>void run('hq_lead_record_refund',{p_amount:Number(refund),p_note:refundNote})}>Record refund</Button>{lead.client_cancelled_at&&<p className="text-sm">Cancelled {new Date(lead.client_cancelled_at).toLocaleDateString()}</p>}<p className="text-sm">Refunds: ${Number(lead.refund_amount ?? 0).toFixed(2)} {lead.refund_note}</p></>}
    </div></details>}
  </section>;
}
