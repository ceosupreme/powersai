import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Check, Pencil, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useSalesPackages, useSalesSettings } from '@/hooks/useSalesDesk';
import { toast } from '@/hooks/use-toast';
import { OFFER_PREFIX, offerFields, validAmounts, type SalesOffer } from '@/lib/salesCatalog';

function OfferEditor({offer, close}:{offer:SalesOffer; close:()=>void}) {
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const qc=useQueryClient();
  const {isAdmin}=useAuth();
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if (!isAdmin || saving) return;
    const form=new FormData(e.currentTarget);
    const read=(name:string)=>String(form.get(name)??'').trim();
    const next={...offer, name:read('name'), setup:Number(read('setup')), monthly:Number(read('monthly')),
      price_note:read('terms'), pitch:read('pitch'), fit:read('fit'),
      items:read('items').split('\n').map(line=>line.trim()).filter(Boolean)};
    if (!next.name || !next.price_note || !next.pitch || !next.fit || !next.items.length)
      return setError('Complete the package details, including at least one service.');
    if (!validAmounts(next) || (next.direct && !next.setup && !next.monthly))
      return setError('Enter a valid starting price for the package.');
    setSaving(true);setError('');
    const key=OFFER_PREFIX+offer.slug;
    const patch={value:offerFields(next),updated_at:new Date().toISOString()};
    try {
      const result=offer.revision
        ? await supabase.from('sales_settings').update(patch).eq('key',key).eq('updated_at',offer.revision).select('key')
        : await supabase.from('sales_settings').insert({key,...patch}).select('key');
      if(result.error && result.error.code!=='23505')throw new Error(result.error.message);
      if(!result.data?.length) {
        await qc.invalidateQueries({queryKey:['sales-packages']});
        throw new Error('Someone changed this offer. Cancel and reopen it to review their changes.');
      }
      await qc.invalidateQueries({queryKey:['sales-packages']});
      toast({title:'Offer saved for the sales team'});
      close();
    }catch(err){setError(err instanceof Error?err.message:'Could not save this offer.');}
    finally{setSaving(false);}
  }
  if(!isAdmin)return null;
  return <form className="space-y-3 rounded-lg border bg-card p-4 text-sm" onSubmit={save}>
    <h3 className="font-semibold">Edit {offer.name}</h3>
    <p>Updates apply to the sales desk and rep scripts. Public pricing, earlier handoffs and confirmed deals stay as recorded.</p>
    {offer.publicPrice&&<p className="text-muted-foreground">Public starting price · {offer.publicPrice}</p>}
    <label className="block">Package name<Input name="name" defaultValue={offer.name} required maxLength={80}/></label>
    <div className="grid gap-3 sm:grid-cols-2">
      <label>One-time amount ($)<Input type="number" name="setup" step="0.01" min="0" required defaultValue={offer.setup}/></label>
      <label>Monthly amount ($)<Input type="number" name="monthly" step="0.01" min="0" required defaultValue={offer.monthly}/></label>
    </div>
    {!offer.direct&&<p>Use zero for both amounts to show “Custom quote.” The founder confirms the price.</p>}
    <label className="block">Terms and ownership<Textarea name="terms" defaultValue={offer.price_note} required maxLength={800}/></label>
    <label className="block">Best fit<Textarea name="fit" defaultValue={offer.fit} required maxLength={500}/></label>
    <label className="block">How to explain it<Textarea name="pitch" defaultValue={offer.pitch} required maxLength={800}/></label>
    <label className="block">Included services, one per line<Textarea name="items" rows={6} defaultValue={offer.items.join('\n')} required maxLength={3000}/></label>
    {error&&<p role="alert" className="text-destructive">{error}</p>}
    <div className="flex gap-2"><Button disabled={saving}>{saving?'Saving…':'Save sales offer'}</Button>
      <Button disabled={saving} type="button" variant="outline" onClick={close}>Cancel</Button></div>
  </form>;
}

function MailSettings(){
  const {data}=useSalesSettings();
  const {isAdmin}=useAuth();
  const [busy,setBusy]=useState(false);
  const [editing,setEditing]=useState(false);
  const qc=useQueryClient();
  if(!isAdmin||!data)return null;
  const address=data.mailing_address;
  return <section className="rounded-lg border bg-card p-4 space-y-2 text-sm">
    <h3 className="font-semibold">Sales email footer</h3>
    {address?<p className="whitespace-pre-wrap">{address}</p>:<p>Email outreach is paused. Add the business mailing address so reps can open email drafts with the correct footer.</p>}
    {editing?<form onSubmit={async e=>{
      e.preventDefault();
      const value=String(new FormData(e.currentTarget).get('address')??'').trim();
      if(!value||busy)return;
      setBusy(true);
      try{
        const res=await supabase.from('sales_settings').update({value,updated_at:new Date().toISOString()})
          .eq('key','mailing_address').eq('value',JSON.stringify(address)).select('key');
        if(res.error || !res.data?.length)throw new Error(res.error?.message||'Refresh and review the current address.');
        await qc.invalidateQueries({queryKey:['sales-settings']});
        setEditing(false);toast({title:'Sales email footer saved'});
      }catch(err){toast({title:'Could not save address',description:err instanceof Error?err.message:'Try again.',variant:'destructive'});}
      finally{setBusy(false);}
    }} className="space-y-2">
      <label>Business mailing address<Textarea name="address" defaultValue={address} required maxLength={400}/></label>
      <div className="flex gap-2"><Button disabled={busy}>Save address</Button>
        <Button type="button" disabled={busy} variant="outline" onClick={()=>setEditing(false)}>Cancel</Button></div>
    </form>:<Button variant="outline" onClick={()=>setEditing(true)}>{address?'Edit address':'Add address'}</Button>}
  </section>;
}

export function SalesOffers({compact=false}:{compact?:boolean}){
  const catalog=useSalesPackages();
  const {isAdmin}=useAuth();
  const [editing,setEditing]=useState<SalesOffer|null>(null);
  if(catalog.isError)return <p role="alert">Pricing unavailable. Confirm terms with the owner before quoting. <Button variant="link" onClick={()=>void catalog.refetch()}>Retry</Button></p>;
  if(!catalog.data)return <p role="status">Loading offers…</p>;
  return <section className="min-w-0 space-y-4">
    {!compact&&<header className="space-y-1"><h2 className="text-xl font-semibold">Choose the right offer</h2>
      <p className="text-sm text-muted-foreground">Ask what the customer wants to fix. Match the problem to one offer, then confirm the next step. Prices are starting amounts.</p>
    </header>}
    <div className="divide-y rounded-xl border bg-card">
      {catalog.data.map(o=><div key={o.slug} className="p-3 sm:p-4">
        {editing?.slug===o.slug?<OfferEditor offer={editing} close={()=>setEditing(null)}/>:
        <><details className="group">
          <summary className="cursor-pointer list-none space-y-1.5 [&::-webkit-details-marker]:hidden">
            <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <strong className="font-semibold">{o.name}</strong>
              <span className="font-medium text-primary tabular-nums">{o.price}</span>
            </span>
            <span className="block text-sm">{o.fit}</span>
            <span className="block text-sm text-muted-foreground">{o.price_note}</span>
            <span className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-muted px-2 py-1 font-medium">{o.direct?'Ask for the sale after the preview':'Book a founder call'}</span>
              <span className="font-medium text-primary group-open:hidden">View scope and pitch</span>
              <span className="hidden font-medium text-primary group-open:inline">Hide details</span>
            </span>
          </summary>
          <div className="space-y-2 pt-3 text-sm">
            <p className="rounded-md bg-primary/5 p-3 leading-relaxed">“{o.pitch}”</p>
            <ul className="space-y-1">{o.items.map((item,i)=><li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary"/>{item}</li>)}</ul>
            <p>{o.direct?'When they say yes, confirm the email, select I closed it and wait for owner confirmation.':'Ask who approves spending. Collect two possible meeting times and log Intro call booked.'}</p>
          </div>
        </details>
        {!compact&&isAdmin&&<div className="mt-2 flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={!!editing} onClick={()=>setEditing(o)} aria-label={'Edit '+o.name}><Pencil className="mr-2 h-3.5 w-3.5"/>Edit offer</Button>
          {!!o.revision&&<span className="text-xs text-muted-foreground">Sales terms saved{ o.publicPrice?' · Public price '+o.publicPrice:''}</span>}
        </div>}</>}
      </div>)}
    </div>
    <p className="flex items-start gap-2 text-sm text-muted-foreground"><ShieldCheck className="h-5 w-5 shrink-0"/>
      Bring custom work, ads, video and publishing to the founder. Confirm outside costs in writing. Never promise revenue, rank or lead volume.</p>
    {!compact&&isAdmin&&<MailSettings/>}
  </section>;
}
