import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { CheckCircle2, Circle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSalesScripts } from '@/hooks/useSalesDesk';
import { contactScript, fillLeadScript, practiceOutcomeText, type LeadResult, type SalesSettings } from '@/lib/leads';
import type { Prospect } from '@/hooks/useProspects';
import { LeadResultSheet } from './LeadResultSheet';
import { SalesOffers } from './SalesOffers';
import { toast } from '@/hooks/use-toast';

const KEYS = ['sales_first_day:offer', 'sales_first_day:practice', 'sales_first_day:first_call'] as const;

const PRACTICE_LEAD: Prospect = {
  id: 'practice-sunny-side',
  business_name: 'Sunny Side Painting',
  contact_name: 'Alex Rivera',
  phone: '(760) 555-0194',
  email: 'alex@example.com',
  city: 'Carlsbad',
  niche: 'Painting',
  rating: 4.8,
  review_count: 62,
  lead_type: 'no_website',
  status: 'new',
  source: 'manual',
  time_zone: 'America/Los_Angeles',
  do_not_contact: false,
  attempt_count: 0,
  created_at: new Date().toISOString(),
} as unknown as Prospect;

export function useFirstDayChecklist() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ['first-day-checklist', user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_checklist_progress')
        .select('item_key')
        .eq('user_id', user!.id)
        .in('item_key', [...KEYS]);
      if (error) throw error;
      return new Set((data ?? []).map((r) => r.item_key));
    },
  });

  const markDone = async (key: (typeof KEYS)[number]) => {
    if (!user?.id || query.data?.has(key)) return;
    const { error } = await supabase.from('user_checklist_progress').upsert({ user_id: user.id, item_key: key });
    if (error) {
      toast({ title: 'Could not save checklist progress', description: error.message, variant: 'destructive' });
      return;
    }
    void qc.invalidateQueries({ queryKey: ['first-day-checklist', user.id] });
  };

  const resetAll = async () => {
    if (!user?.id) return;
    const { error } = await supabase.from('user_checklist_progress').delete().eq('user_id', user.id).in('item_key', [...KEYS]);
    if (error) {
      toast({ title: 'Could not reset the checklist', description: error.message, variant: 'destructive' });
      return;
    }
    void qc.invalidateQueries({ queryKey: ['first-day-checklist', user.id] });
  };

  const done = query.data ?? new Set<string>();
  const allDone = KEYS.every((k) => done.has(k));
  return { done, allDone, markDone, resetAll };
}

export function FirstDayChecklist({
  settings,
  forceShow,
  onDoneShowing,
}: {
  settings: SalesSettings;
  forceShow?: boolean;
  onDoneShowing?: () => void;
}) {
  const { done, allDone, markDone } = useFirstDayChecklist();
  const { profile } = useAuth();
  const { data: scripts = [] } = useSalesScripts();
  const [offerOpen, setOfferOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [practiceResultOpen, setPracticeResultOpen] = useState(false);
  const [practiceMessage, setPracticeMessage] = useState<string | null>(null);

  if (allDone && !forceShow) return null;

  const promisesScript = scripts.find((s) => s.step === 'promises' || s.name.toLowerCase().includes('promise'));
  const openerScript = contactScript(scripts, PRACTICE_LEAD, 'call');
  const rep = profile?.full_name?.trim().split(/\s+/)[0] || '[your name]';

  return (
    <>
      <Card className="max-w-2xl border-primary/30 bg-primary/5">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">First day checklist</h3>
            {forceShow && onDoneShowing && (
              <Button variant="ghost" size="sm" className="h-8" onClick={onDoneShowing}>Hide</Button>
            )}
          </div>
          <ol className="space-y-2 text-sm">
            <li className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                {done.has('sales_first_day:offer') ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
                1. Read the offer
              </span>
              <Button size="sm" variant="outline" className="h-8" onClick={() => setOfferOpen(true)}>Open</Button>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                {done.has('sales_first_day:practice') ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
                2. Practice call
              </span>
              <Button size="sm" variant="outline" className="h-8" onClick={() => { setPracticeMessage(null); setPracticeOpen(true); }}>Practice</Button>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                {done.has('sales_first_day:first_call') ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
                3. First real call
              </span>
              <span className="text-xs text-muted-foreground">{done.has('sales_first_day:first_call') ? 'Done' : 'Auto-checks on first call'}</span>
            </li>
          </ol>
        </CardContent>
      </Card>

      <Dialog open={offerOpen} onOpenChange={setOfferOpen}>
        <DialogContent className="max-w-2xl max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Match the offer to the customer</DialogTitle>
            <DialogDescription>Ask where they lose business. Pick one offer that solves that problem. The owner confirms every sale before it counts as won.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <SalesOffers compact />
            <p>Text only after permission on a call or an inbound request. If they ask you to stop, select “Asked to stop” immediately. Do not record calls.</p>
            {promisesScript && (
              <div className="rounded-md border p-3 space-y-1">
                <p className="font-medium">{promisesScript.name}</p>
                <p className="whitespace-pre-wrap text-muted-foreground">{promisesScript.body}</p>
              </div>
            )}
            <Button className="h-11 w-full" onClick={() => { void markDone('sales_first_day:offer'); setOfferOpen(false); }}>
              Got it — mark step 1 done
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={practiceOpen} onOpenChange={setPracticeOpen}>
        <DialogContent className="max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Practice: Sunny Side Painting</DialogTitle>
            <DialogDescription>Practice with a fictional painter in Carlsbad. Only checklist progress is saved. No one is contacted.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            <p>Alex has 62 reviews and a 4.8 rating, but no website. Try the opener out loud. A customer wrote that the crew left the kitchen spotless.</p>
            {openerScript ? (
              <div className="rounded-md border p-3 space-y-1">
                <p className="font-medium">Opener script</p>
                <p className="whitespace-pre-wrap text-muted-foreground">{fillLeadScript(openerScript.body, PRACTICE_LEAD, rep)}</p>
              </div>
            ) : <p>“Hi Alex, this is {rep} with Supreme Team Media. Where do you send customers who want to see your work before booking an estimate?”</p>}
            <p><strong>Alex replies</strong> “I’m on a job. Can you call back tomorrow at ten?” Choose the result that saves the time Alex requested.</p>
            {practiceMessage && (
              <div className="rounded-md border border-primary/40 bg-primary/5 p-3 font-medium">
                {practiceMessage}
              </div>
            )}
            <Button className="h-11 w-full" onClick={() => setPracticeResultOpen(true)}>
              Practice "What happened?"
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <LeadResultSheet
        lead={PRACTICE_LEAD}
        settings={settings}
        open={practiceResultOpen}
        practiceMode
        onClose={() => setPracticeResultOpen(false)}
        onSaved={(res: LeadResult) => {
          const explanation = practiceOutcomeText(res, settings);
          if (res === 'follow_up') {
            setPracticeMessage('Correct. ' + explanation + ' Write down what Alex wants to discuss next.');
            void markDone('sales_first_day:practice');
          } else {
            setPracticeMessage(explanation + ' Alex answered and requested a specific callback. Try “Talked” and “Follow-up set”.');
          }
        }}
      />
    </>
  );
}
