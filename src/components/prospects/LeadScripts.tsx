import { useState } from 'react';
import { useSalesScripts } from '@/hooks/useSalesDesk';
import { useProspectActivity, useProspectMutations, type Prospect } from '@/hooks/useProspects';
import { contactScript, fillLeadScript, hasInboundContact, spokenScriptsFor, voicemailAllowed, type SalesSettings } from '@/lib/leads';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { SalesOffers } from './SalesOffers';

const questions = [
  ['Goal','What would you like more of right now? Which service or job matters most?'],
  ['Customer journey','How do customers find you? What happens when you miss a call or an online inquiry?'],
  ['Value','What do you keep from a typical job after costs? How many more jobs could you take?'],
  ['Decision','Who else needs to approve this? What budget and start date make sense?'],
  ['Next step','What should we show you first? When should we review it together?'],
];
const workflow = [
  ['Prepare','Read the latest notes and check the listing. Verify the contact and one detail you can mention. Respect paused channels and opt-outs.'],
  ['Open','Use the matching phone or outreach script. Ask who handles new business. If they’re busy, agree on a specific callback time.'],
  ['Qualify','Learn where they lose customers and what a win is worth. Record their words in the lead’s qualification notes.'],
  ['Recommend','Pick one offer. Connect one included service to their problem. For a custom scope or owner quote, ask for two times and log the intro.'],
  ['Review','For a free preview, confirm name, phone and text consent, Google listing, services, service area, photos and delivery time. Log Yes to free preview. Walk through one inquiry together when the link is ready.'],
  ['Close','After the preview, ask for a decision on a rep offer. Select I closed it and verify the email and exact terms. Only the owner confirms a win. If they need time, log a dated follow-up.'],
];

function Qualification({lead}:{lead:Prospect}) {
  const {data:activity=[]}=useProspectActivity(lead.id);
  const {logContact}=useProspectMutations();
  const [answers,setAnswers]=useState<Record<string,string>>({});
  const [status,setStatus]=useState('');
  const last=activity.find(row=>row.kind==='note' && row.summary?.startsWith('Qualification\n'));
  const notes=questions.filter(([k])=>answers[k]?.trim()).map(([k])=>k+' — '+answers[k].trim());
  return <div className="space-y-3 py-3">
    {last&&<p className="whitespace-pre-line break-words rounded-md bg-muted p-3">{last.summary}</p>}
    {questions.map(([key,q])=><label className="block space-y-1" key={key}><span>{q}</span>
      <Textarea rows={2} maxLength={500} value={answers[key]??''} onChange={e=>{setStatus('');setAnswers({...answers,[key]:e.target.value});}}/>
    </label>)}
    <Button type="button" disabled={!notes.length||logContact.isPending} onClick={()=>logContact.mutate({
      prospect:lead,kind:'note',summary:['Qualification',...notes].join('\n'),nextStatus:null,
    },{onSuccess:()=>{setAnswers({});setStatus('Saved in activity. Use What happened? to set the next step.');},
      onError:()=>setStatus('Could not save. Your answers are still here. Try again.')})}>
      {logContact.isPending?'Saving…':'Save qualification note'}
    </Button>
    {status&&<p role="status">{status}</p>}
  </div>;
}

export function SalesPlaybook(){
  const {data:rows=[],isLoading,isError}=useSalesScripts();
  const [view,setView]=useState('Workflow');
  const channels=['Workflow','Phone','Email & text','Qualification','Objections','Closing'];
  const selected=rows.filter(r=>view==='Objections'?r.step==='objection':
    view==='Email & text'?['email','sms'].includes(r.channel):
    view==='Phone'?r.channel==='vm_script'&&['opener','voicemail'].includes(r.step||''):
    view==='Closing'?r.step==='offer_facts'||(r.step==='preview_call'&&r.channel==='vm_script'):false);
  return <section className="space-y-4">
    <h2 className="text-xl font-semibold">Sales playbook</h2>
    <div className="flex flex-wrap gap-2">{channels.map(c=><Button key={c} variant={view===c?'default':'outline'} aria-pressed={view===c} onClick={()=>setView(c)}>{c}</Button>)}</div>
    {view==='Workflow'?<ol className="grid gap-3 md:grid-cols-2">{workflow.map(([label,step],i)=>
      <li key={label} className="rounded-lg border bg-card p-4 space-y-1"><h3 className="font-semibold">{i+1}. {label}</h3><p className="text-sm leading-relaxed">{step}</p></li>)}</ol>:
    view==='Qualification'?<div className="space-y-3 rounded-lg border bg-card p-4"><p>Ask in your own words. Save the answers under Qualify on the lead.</p>
      {questions.map(([key,q])=><p key={key}><strong>{key}</strong><br/>{q}</p>)}</div>:
    isLoading?<p>Loading scripts…</p>:isError?<p role="alert">Could not load the current scripts. Check again before quoting.</p>:
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">Open a lead to fill in the customer details. Verify every fact in brackets. Use the contact buttons on the lead to check channel availability.</p>
        {!selected.length&&<p>No scripts available in this category.</p>}
        <div className="rounded-lg border bg-card divide-y">{selected.map(r=>
          <details key={r.id} className="p-4"><summary className="font-medium cursor-pointer">{r.name}</summary>
            <div className="mt-3 whitespace-pre-wrap break-words max-w-3xl leading-relaxed">{r.subject&&<p className="font-medium">{r.subject}</p>}{r.body}</div></details>)}</div>
      </div>}
  </section>;
}

export function LeadScripts({lead,rep,settings,compact=false}:{lead:Prospect;rep:string;settings:SalesSettings;compact?:boolean}) {
  const {data:rows=[],isLoading,isError}=useSalesScripts();
  if (lead.do_not_contact || lead.opted_out_at || ['won','dead'].includes(lead.status))return null;
  const primary=lead.preview_link?'preview_call':'opener';
  const social=lead.source==='social'&&!hasInboundContact(lead)&&lead.lead_type==='hand_raise'&&!lead.preview_link&&!lead.preview_by;
  const spoken=spokenScriptsFor(rows,lead.lead_type,primary);
  const answers=spokenScriptsFor(rows,lead.lead_type,'objection');
  const message=[contactScript(rows,lead,'email'),contactScript(rows,lead,'text')].filter(r=>!!r);
  const fill=(body:string)=>fillLeadScript(body,{...lead,their_words:String(lead.preview_answers?.services ?? '')},rep);
  if(isError)return <p role="alert">Scripts unavailable. Check current pricing before quoting.</p>;
  if(isLoading)return <p>Loading scripts…</p>;
  return <section aria-label="Call guide" className="space-y-2 text-sm">
    <details open={compact} className="rounded-lg bg-muted/50 p-3">
      <summary className="font-semibold cursor-pointer">{lead.preview_link?'Preview and close':'Phone opener'}</summary>
      {lead.lead_type==='no_website'&&!lead.preview_link&&<p className="mt-2 font-medium">Verify the listing before calling. If reviews or ratings are missing, skip those lines and ask how customers reach them.</p>}
      {social?<p className="mt-3">{fill('“Hi {first_name}, this is {rep} from Supreme Team Media. I saw your post about [specific need]. Are you still looking for help with that?”')}</p>:
        spoken.map(r=><p key={r.id} className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{fill(r.body)}</p>)}
      {!social&&!spoken.length&&<p>No matching opener loaded.</p>}
    </details>
    {voicemailAllowed(lead.attempt_count??0,settings.cadence,!!lead.preview_by)&&
      spokenScriptsFor(rows,lead.lead_type,'voicemail').map(r=><details key={r.id} className="border-b py-2"><summary className="cursor-pointer font-medium">Voicemail for this attempt</summary><p className="mt-2 whitespace-pre-wrap">{fill(r.body)}</p></details>)}
    <details className="border-b py-2"><summary className="font-medium cursor-pointer">Qualify and save answers</summary><Qualification key={lead.id} lead={lead}/></details>
    <details className="border-b py-2"><summary className="font-medium cursor-pointer">Compare offers and prices</summary><div className="pt-3"><SalesOffers compact/></div></details>
    <details className="border-b py-2"><summary className="font-medium cursor-pointer">Handle objections</summary>
      {answers.map(r=><details key={r.id} className="ml-2 py-2"><summary className="cursor-pointer font-medium">{r.name}</summary><p className="mt-2 whitespace-pre-wrap">{fill(r.body)}</p></details>)}
    </details>
    <details className="border-b py-2"><summary className="font-medium cursor-pointer">Email and text wording</summary>
      <p className="my-2 text-muted-foreground">Use only available channels below. Check every placeholder and verify the facts before sending.</p>
      {social?<p>{fill('Hi {first_name}, I saw your post about [specific need]. I’m {rep} with Supreme Team Media. Are you still looking for help?')}</p>:
      message.map(r=><div key={r.id} className="p-2 space-y-1"><strong>{r.name}</strong>{r.subject&&<p>{fill(r.subject)}</p>}<p className="whitespace-pre-wrap">{fill(r.body)}</p></div>)}
    </details>
  </section>;
}
