import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { CheckCircle2, Circle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSalesScripts } from '@/hooks/useSalesDesk';
import { practiceOutcomeText, type LeadResult, type SalesSettings } from '@/lib/leads';
import type { Prospect } from '@/hooks/useProspects';
import { LeadResultSheet } from './LeadResultSheet';

const KEYS = ['sales_first_day:offer', 'sales_first_day:practice', 'sales_first_day:first_call'] as const;

const PRACTICE_LEAD: Prospect = {
  id: 'practice-sunny-side',
  business_name: 'Practice: Sunny Side Painting',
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
    await supabase.from('user_checklist_progress').upsert({ user_id: user.id, item_key: key });
    void qc.invalidateQueries({ queryKey: ['first-day-checklist', user.id] });
  };

  const resetAll = async () => {
    if (!user?.id) return;
    await supabase.from('user_checklist_progress').delete().eq('user_id', user.id).in('item_key', [...KEYS]);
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
  const { data: scripts = [] } = useSalesScripts();
  const [offerOpen, setOfferOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [practiceResultOpen, setPracticeResultOpen] = useState(false);
  const [practiceMessage, setPracticeMessage] = useState<string | null>(null);

  if (allDone && !forceShow) return null;

  const promisesScript = scripts.find((s) => s.step === 'promises' || s.name.toLowerCase().includes('promise'));
  const openerScript = scripts.find((s) => s.lead_type === 'no_website' && s.step === 'opener') ?? scripts[0];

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
        <DialogContent className="max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>The offer & promises</DialogTitle>
            <DialogDescription>What you can close on the spot, and what goes to Sean.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Local Growth:</strong> $300/month, $0 down, 3 months then month-to-month (you can close).</li>
              <li><strong>Startup:</strong> $799 once (you can close).</li>
              <li><strong>Standard Web ($2,500 or $297/mo × 12), Operations ($5,000 setup), Full House:</strong> book an intro call with Sean.</li>
              <li><strong>Rules:</strong> Text only after yes on a call or inbound contact. Stop means immediate Do Not Contact. No call recording.</li>
            </ul>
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
            <DialogDescription>4.8 stars · 62 reviews · no website · This lead is made up and nothing is saved.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            {openerScript && (
              <div className="rounded-md border p-3 space-y-1">
                <p className="font-medium">Opener script</p>
                <p className="whitespace-pre-wrap text-muted-foreground">{openerScript.body}</p>
              </div>
            )}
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
          setPracticeMessage(practiceOutcomeText(res, settings));
          void markDone('sales_first_day:practice');
        }}
      />
    </>
  );
}