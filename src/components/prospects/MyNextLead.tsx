import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { salesRpc, useSalesActivitySummary, useSalesSettings, useWrongPhones } from '@/hooks/useSalesDesk';
import { useProspectActivity, type Prospect } from '@/hooks/useProspects';
import { TOP_LEAD_REASON, sourceLabel, todayPacific, voicemailAllowed } from '@/lib/leads';
import { firstStep, salesQueue, usableNumber } from '@/lib/salesQueue';
import { LeadScripts } from './LeadScripts';
import { SalesContactActions } from './SalesContactActions';
import { FirstDayChecklist, useFirstDayChecklist } from './FirstDayChecklist';
import { HelpTip } from '@/components/help/HelpTip';
import { HELP_KEYS } from '@/config/helpKeys';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

function savedSkips(key: string): string[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function LeadContext({ lead }: { lead: Prospect }) {
  const { data: activity = [] } = useProspectActivity(lead.last_contacted_at || lead.next_try_at || lead.next_follow_up ? lead.id : null);
  const lastNote = activity.find(row => row.summary && !['Dial started', 'Skipped until tomorrow'].includes(row.summary)
    && !['auto', 'status'].includes(row.kind))?.summary?.replace(/\s*\[result:[^\]]+\]\s*$/, '');
  const background = [lead.sell_notes, lead.notes].filter(value => value?.trim() && value !== lead.their_words);
  return (
    <div className="rounded-lg bg-muted/60 p-4 text-sm space-y-2">
      <p className="font-medium">{firstStep(lead)}</p>
      {lastNote && <p className="whitespace-pre-wrap break-words"><strong>Last activity</strong> · {lastNote}</p>}
      {lead.their_words && (
        <div>
          <p className="text-muted-foreground">{lead.source === 'social' ? 'Original post' : 'In their words'}</p>
          <p className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words">{lead.their_words}</p>
        </div>
      )}
      {background.length > 0 && (
        <details open={!lead.their_words}>
          <summary className="cursor-pointer font-medium">Research &amp; notes</summary>
          <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap break-words">{background.join('\n\n')}</p>
        </details>
      )}
      {lead.source_url && /^https?:\/\//i.test(lead.source_url) && (
        <a className="inline-block underline" target="_blank" rel="noreferrer" href={lead.source_url}>Check original source</a>
      )}
    </div>
  );
}

export function MyNextLead({ leads, names, onOpen }: {
  leads: Prospect[];
  names: Record<string, string>;
  onOpen: (p: Prospect) => void;
}) {
  const { user, profile } = useAuth();
  const { data: settings, isError } = useSalesSettings();
  const counts = useSalesActivitySummary();
  const summary = counts.data;
  const phones = useWrongPhones();
  const [showChecklist, setShowChecklist] = useState(false);
  const { resetAll } = useFirstDayChecklist();
  const qc = useQueryClient();
  const [now, setNow] = useState(new Date());
  const today = todayPacific(now);
  const key = `sales-skips:${user?.id}:${today}`;
  const [localSkips, setLocalSkips] = useState<{ key: string; ids: string[] }>(() => ({ key, ids: savedSkips(key) }));
  const [selected, setSelected] = useState<string | null>(null);
  const [holder, setHolder] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());
  const [holdFailed, setHoldFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [skipping, setSkipping] = useState(false);

  const skipped = useMemo(() => new Set([
    ...(localSkips.key === key ? localSkips.ids : savedSkips(key)),
    ...(summary?.today === today ? summary.skipped_today ?? [] : []),
  ]), [localSkips, key, summary, today]);
  const { ready, paused } = useMemo(() => {
    if (!settings || !user || !summary || !phones.data) return { ready: [], paused: [] };
    return salesQueue(leads, settings, { me: user.id, now, skipped, unavailable, wrongPhones: phones.data });
  }, [leads, user, now, skipped, unavailable, phones.data, settings, summary]);
  const next = ready.find(row => row.lead.id === selected) ?? ready[0];
  const lead = next?.lead;

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setUnavailable(previous => previous.size ? new Set() : previous);
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  const leadId = lead?.id;
  useEffect(() => {
    setSelected(null);
    if (!leadId || !user?.id) return;
    let cancelled = false;
    let acquired = false;
    const release = () => void salesRpc('hq_lead_release', { p_prospect_id: leadId }).catch(() => {});
    setHoldFailed(false);
    void salesRpc('hq_lead_claim', { p_prospect_id: leadId }).then(claim => {
      if (cancelled) {
        if (claim.claimed) release();
        return;
      }
      if (claim.claimed) {
        acquired = true;
        setSelected(leadId);
        setHolder(null);
      } else {
        setHolder(claim.working_by);
        setUnavailable(old => new Set([...old, leadId]));
        setSelected(null);
      }
    }).catch(error => {
      if (cancelled) return;
      setHoldFailed(true);
      toast({ title: 'Could not hold lead', description: error.message, variant: 'destructive' });
    });
    return () => {
      cancelled = true;
      if (acquired) release();
    };
  }, [leadId, user?.id, retry]);

  const skip = async () => {
    if (!lead || !user || skipping || selected !== lead.id) return;
    setSkipping(true);
    try {
      const { error } = await supabase.from('prospect_activity').insert({
        prospect_id: lead.id, kind: 'note', summary: 'Skipped until tomorrow', created_by: user.id,
      });
      if (error) throw error;
      const ids = [...skipped, lead.id];
      setLocalSkips({ key, ids });
      try { sessionStorage.setItem(key, JSON.stringify(ids)); } catch { /* HQ already stored the skip. */ }
      setSelected(null);
      void qc.invalidateQueries({ queryKey: ['sales-activity'] });
    } catch (e) {
      toast({ title: 'Could not skip', description: e instanceof Error ? e.message : 'Try again.', variant: 'destructive' });
    } finally {
      setSkipping(false);
    }
  };

  if (!settings) return <p role={isError ? 'alert' : 'status'}>{isError ? 'Sales settings could not be loaded.' : 'Loading sales settings…'}</p>;
  const myToday = summary?.today_by_person.find(row => row.user_id === user?.id);
  const stats = [
    ['Dials', myToday?.dials], ['Conversations', myToday?.conversations], ['Preview yeses', myToday?.preview_yeses],
    ['Intro calls', myToday?.intro_booked], ['Pending closes', myToday?.pending_closes], ['Won', myToday?.won],
  ] as const;
  const hours = lead?.snapshot?.regularOpeningHours as { weekdayDescriptions?: string[] } | undefined;
  const handoff = lead ? summary?.handoff_notes?.[lead.id] : undefined;
  const rep = profile?.full_name || '[your name]';
  const zone = lead?.time_zone || 'America/Los_Angeles';
  const queueError = (!summary && counts.isError) || (!phones.data && phones.isError);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">Your activity today <span className="font-normal text-sm text-muted-foreground">· Pacific time · {summary?.streak ?? 0} day streak</span></h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-10 w-10 shrink-0" aria-label="First day help"><HelpCircle className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setShowChecklist(true)}>Show me again</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => { void resetAll(); setShowChecklist(true); }}>Reset first-day checklist</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 border-y divide-x py-3 gap-y-3">
        {stats.map(([label, value]) => (
          <div key={label} className="min-w-0 px-3">
            <p className="text-xl font-semibold tabular-nums">{summary ? value ?? 0 : '—'}</p>
            <p className="text-sm text-muted-foreground break-words">{label}</p>
          </div>
        ))}
      </div>
      <FirstDayChecklist settings={settings} forceShow={showChecklist} onDoneShowing={() => setShowChecklist(false)} />
      {holder && <p role="status">{names[holder] ?? 'Another rep'} already has a hold. HQ will check for another lead.</p>}
      {queueError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>HQ could not verify skipped leads or flagged phone numbers.</p>
          <Button variant="outline" onClick={() => { void counts.refetch(); void phones.refetch(); }}>Try again</Button>
        </div>
      ) : !summary || !phones.data ? <p role="status">Checking contact options…</p> : (
        <>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="font-medium">{ready.length} ready now</span>
            <span className="text-muted-foreground">{skipped.size} skipped today</span>
            {!settings.mailing_address.trim() && <span className="text-muted-foreground">Email is paused until the owner adds a business mailing address.</span>}
          </div>
          {paused.length > 0 && (
            <details className="rounded-lg border text-sm">
              <summary className="cursor-pointer p-3 font-medium">{paused.length} waiting for contact details or calling hours</summary>
              <div className="max-h-64 overflow-y-auto divide-y">
                {paused.map(row => (
                  <button key={row.lead.id} type="button" onClick={() => onOpen(row.lead)} className="block w-full text-left p-3 hover:bg-muted">
                    <span className="block break-words font-medium">{row.lead.business_name}</span>
                    <span className="text-muted-foreground">{row.why}</span>
                  </button>
                ))}
              </div>
            </details>
          )}
          {!lead ? (
            <p className="py-8 text-center text-muted-foreground">
              {paused.length ? 'No one else is ready. Review the paused leads above.' : 'No lead is due right now.'}
            </p>
          ) : holdFailed ? (
            <Button variant="outline" onClick={() => setRetry(v => v + 1)}>Retry holding this lead</Button>
          ) : selected !== lead.id ? <p role="status">Checking the team’s hold on this lead…</p> : (
            <Card key={lead.id} className="max-w-3xl">
              <CardContent className="p-4 sm:p-6 space-y-5">
                <header className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{TOP_LEAD_REASON[next.reason]}</Badge>
                    <Badge variant="secondary">{sourceLabel(lead.source, lead.platform)}</Badge>
                    <span className="text-sm text-muted-foreground">{next.channel === 'call' ? 'Call available' : 'Email available'}</span>
                    <HelpTip helpKey={HELP_KEYS.salesHold} title="Temporary hold">HQ holds a lead for {settings.cadence.hold_minutes} minutes to prevent duplicate calls.</HelpTip>
                  </div>
                  <h2 className="text-2xl font-semibold break-words">{lead.business_name}</h2>
                  <p>{[lead.contact_name || 'Owner name not on file', lead.city, lead.assigned_to ? 'Assigned to ' + (names[lead.assigned_to] ?? 'a team member') : 'Unassigned'].filter(Boolean).join(' · ')}</p>
                  {handoff && <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm whitespace-pre-wrap break-words">{handoff.summary}</div>}
                  <p className="text-sm text-muted-foreground">
                    {lead.preview_by ? 'Preview follow-up' : `Try ${(lead.attempt_count ?? 0) + 1} of ${settings.cadence.max_tries}`}
                    {lead.next_try_at ? ' · Callback due ' + new Date(lead.next_try_at).toLocaleString('en-US', {
                      timeZone: zone, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
                    }) : lead.next_follow_up ? ' · Follow up by ' + lead.next_follow_up.slice(0, 10) : ''}
                  </p>
                  {voicemailAllowed(lead.attempt_count ?? 0, settings.cadence, !!lead.preview_by) && (
                    <p className="text-sm font-medium">If they do not answer this time, leave one short voicemail.</p>
                  )}
                  {hours?.weekdayDescriptions?.length ? (
                    <details><summary className="text-sm cursor-pointer">Google listing hours</summary><p className="whitespace-pre-wrap text-sm">{hours.weekdayDescriptions.join('\n')}</p></details>
                  ) : null}
                </header>
                <LeadContext lead={lead} />
                <LeadScripts compact lead={lead} rep={rep} settings={settings} />
                <p className="text-sm">After each attempt, choose “What happened?” to log the outcome. If they ask for a callback, confirm a day and time.</p>
                <SalesContactActions lead={usableNumber(lead.phone) ? lead : { ...lead, phone: null }} settings={settings} rep={rep} />
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" className="h-11 flex-1" onClick={() => onOpen(lead)}>Lead details</Button>
                  <Button variant="ghost" disabled={skipping} className="h-11" onClick={() => void skip()}>Skip until tomorrow</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
