import { ChevronDown } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { Prospect } from '@/hooks/useProspects';
import { useSalesSettings } from '@/hooks/useSalesDesk';
import { salesPay } from '@/lib/leads';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function MySalesSummary({ leads }: { leads: Prospect[] }) {
  const { user } = useAuth();
  const { data: settings, isError } = useSalesSettings();
  if (!user?.id) return null;

  const now = new Date();
  const pending = leads.filter(p =>
    p.pending_close && !p.won_confirmed_at && p.status !== 'dead' &&
    (p.pending_close.closed_by || p.closed_by || p.assigned_to) === user.id
  );
  // Match the sales team's pay report, including its fallback for older wins.
  const wins = leads.filter(p => p.won_confirmed_at && (p.closed_by || p.assigned_to) === user.id);
  let setup = 0;
  let monthly = 0;
  let accrued = 0;
  for (const p of wins) {
    const once = Number(p.won_setup_amount ?? 0);
    const recurring = Number(p.won_monthly_amount ?? 0);
    setup += once;
    if (!p.client_cancelled_at || Date.parse(p.client_cancelled_at) > now.getTime()) {
      monthly += recurring;
    }
    if (settings) {
      accrued += salesPay(
        once, recurring, p.pay_level || 'rep_alone', settings, p.won_confirmed_at,
        p.client_cancelled_at, Number(p.refund_amount ?? 0), now,
      ).accrued;
    }
  }

  return (
    <details className="group rounded-xl border bg-card text-card-foreground">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 text-sm [&::-webkit-details-marker]:hidden">
        <span className="flex flex-1 flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="font-semibold">My sales &amp; commission</span>
          <span className="tabular-nums text-muted-foreground">{pending.length} pending · {wins.length} confirmed</span>
        </span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 group-open:rotate-180" />
      </summary>
      <div className="space-y-3 border-t px-4 py-3 text-sm">
        <dl className="grid gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Setup sales, all time</dt>
            <dd className="break-words text-lg font-semibold tabular-nums">{usd.format(setup)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Active monthly sales</dt>
            <dd className="break-words text-lg font-semibold tabular-nums">{usd.format(monthly)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Estimated commission so far</dt>
            <dd className="break-words text-lg font-semibold tabular-nums">
              {settings ? usd.format(accrued) : isError ? 'Unavailable' : 'Loading…'}
            </dd>
          </div>
        </dl>
        <p className="text-muted-foreground">
          Commission starts when the owner confirms the sale. This estimate accounts for cancellations and refunds.
          Verify client payments and subtract any commission already paid.
        </p>
      </div>
    </details>
  );
}
