import { useState } from 'react';
import { CalendarClock, ChevronRight, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SalesTeamCard } from '@/components/workspace/SalesTeamCard';
import { useAuth } from '@/context/AuthContext';
import type { Prospect } from '@/hooks/useProspects';
import { useSalesActivitySummary, useSalesPackages } from '@/hooks/useSalesDesk';
import { formatDay, todayPacific } from '@/lib/leads';
import { activityStart, openOpportunities, pendingEstimate, repWorkload, salesTasks } from '@/lib/salesOverview';
import { cn } from '@/lib/utils';

interface Props {
  leads: Prospect[];
  names: Record<string, string>;
  onOpen: (lead: Prospect) => void;
  onAssign: () => void;
}

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 });
const ptTime = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' });
const selectStyle = 'h-10 max-w-full rounded-md border bg-background px-3 text-sm';

export function SalesOverview(props: Props) {
  const { isAdmin } = useAuth();
  return isAdmin ? <ManagerDesk {...props} /> : null;
}

function ManagerDesk({ leads, names, onOpen, onAssign }: Props) {
  const [rep, setRep] = useState('');
  const [period, setPeriod] = useState<'today' | 'week' | 'month'>('week');
  const [filter, setFilter] = useState('Attention');
  const [limit, setLimit] = useState(6);
  const now = new Date();
  const today = todayPacific(now);
  const summary = useSalesActivitySummary(activityStart(today, period), today);
  const prices = useSalesPackages();
  const open = openOpportunities(leads);
  const tasks = salesTasks(open, now);
  const people = repWorkload(open, tasks, summary.data?.range_by_person ?? []);
  const visiblePeople = people.filter(r => !rep || r.id === rep);
  const name = (id: string | null) => id ? names[id] || 'Team member' : 'Unassigned';
  const scoped = open.filter(p => !rep || p.assigned_to === rep);
  const scopedTasks = tasks.filter(t => !rep || t.lead.assigned_to === rep);
  const queues = {
    Attention: scopedTasks.filter(t => t.priority < 6),
    'Owner review': scopedTasks.filter(t => t.owner),
    Overdue: scopedTasks.filter(t => t.overdue),
    'Due today': scopedTasks.filter(t => t.due),
    Unscheduled: scopedTasks.filter(t => !t.date),
    Upcoming: scopedTasks.filter(t => t.date && !t.due && !t.overdue),
  };
  const queue = queues[filter as keyof typeof queues];
  const estimate = pendingEstimate(scoped, prices.data ?? []);
  const unassigned = open.filter(p => !p.assigned_to).length;
  const changeRep = (id: string) => { setRep(id); setFilter('Attention'); setLimit(6); };

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold">Sales overview</h2>
        <p className="text-sm text-muted-foreground">{scoped.length} open opportunities · {unassigned} unassigned across the team</p>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <select aria-label="Filter sales overview by rep" value={rep} className={selectStyle}
          onChange={e => changeRep(e.target.value)}>
          <option value="">All reps</option>
          {people.map(({ id }) => <option value={id} key={id}>{name(id)}</option>)}
        </select>
        <Button onClick={onAssign} variant="outline" className="h-10">
          <UserPlus className="mr-2 h-4 w-4" />Assign leads
        </Button>
      </div>
    </div>

    <Card className="grid grid-cols-2 gap-3 p-4 md:grid-cols-4">
      {[
        ['Pending closes', estimate.count], ['Overdue follow-ups', queues.Overdue.length],
        ['Potential one-time', prices.data || estimate.quoted ? dollars.format(estimate.setup) : '—'],
        ['Potential monthly', prices.data || estimate.quoted ? dollars.format(estimate.monthly) : '—'],
      ].map(([label, value]) => <div key={label} className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="break-words text-2xl font-semibold tabular-nums">{value}</p>
      </div>)}
      <p className="col-span-full text-sm text-muted-foreground">
        Estimates use the recorded quote, falling back to current starting prices. Confirm sales before counting revenue.
        {prices.isError && ' Current starting prices are unavailable.'}
        {!prices.isLoading && estimate.unpriced > 0 && ` Excluded ${estimate.unpriced} with no matching price.`}
      </p>
    </Card>

    <Card className="overflow-hidden">
      <div className="space-y-3 p-4">
        <h3 className="flex items-center gap-2 font-semibold"><CalendarClock className="h-5 w-5 text-primary" />Follow-up queue</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(queues).map(([key, list]) => <Button key={key} variant={filter === key ? 'default' : 'outline'}
            aria-pressed={filter === key} onClick={() => { setFilter(key); setLimit(6); }}>
            {key} ({list.length})
          </Button>)}
        </div>
        <p className="text-sm text-muted-foreground">
          Open a lead to check the notes, confirm a sale or set a follow-up. Times are Pacific. Untouched cold leads stay in All leads.
        </p>
      </div>
      <ul className="divide-y border-t">
        {queue.slice(0, limit).map(({ lead, action, date, time, overdue }) => {
          const held = lead.working_by && lead.working_until && Date.parse(lead.working_until) > now.getTime();
          return <li key={lead.id}>
            <button type="button" onClick={() => onOpen(lead)}
              className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-4 text-left text-sm hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <span className="min-w-0 break-words">
                <span className="block font-medium">{lead.business_name}</span>
                <span className="text-muted-foreground">{name(lead.assigned_to)}{held && ` · ${name(lead.working_by ?? null)} is working this lead`}</span>
              </span>
              <span className="col-start-1 sm:col-start-auto">
                <span className="block">{action}</span>
                <span className={cn('text-muted-foreground', overdue && 'font-medium text-destructive')}>
                  {overdue && 'Overdue · '}{date ? formatDay(date) : 'No date set'}{time && ` · ${ptTime.format(new Date(time))}`}
                </span>
              </span>
              <ChevronRight className="col-start-2 row-span-2 row-start-1 h-4 w-4 text-muted-foreground sm:col-start-3 sm:row-span-1" />
            </button>
          </li>;
        })}
      </ul>
      {!queue.length && <p className="p-4 text-sm text-muted-foreground">No leads in this view.</p>}
      {queue.length > limit && <Button className="m-3" variant="outline" onClick={() => setLimit(limit + 10)}>Show more ({queue.length - limit} left)</Button>}
    </Card>

    <Card className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Rep activity</h3>
        <select className={selectStyle} aria-label="Rep activity period" value={period} onChange={e => setPeriod(e.target.value as typeof period)}>
          <option value="today">Today</option>
          <option value="week">This week</option>
          <option value="month">Last 30 days</option>
        </select>
      </div>
      {summary.isError ? <p role="alert" className="text-sm text-destructive">Activity is unavailable. <button className="underline" onClick={() => void summary.refetch()}>Retry</button></p>
        : summary.isLoading ? <p className="text-sm">Loading activity…</p>
        : !visiblePeople.length ? <p className="text-sm text-muted-foreground">No activity for this period.</p>
        : <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-right text-sm tabular-nums">
            <thead><tr className="border-b text-muted-foreground">
              <th className="py-2 pr-3 text-left font-medium">Rep</th>
              {['Open', 'Overdue', 'Dials', 'Talks', 'Previews', 'Intros', 'Sent to close', 'Won'].map(label =>
                <th key={label} className="px-2 py-2 font-medium">{label}</th>)}
            </tr></thead>
            <tbody className="divide-y">{visiblePeople.map(({ id, activity: a, assigned, overdue }) => <tr key={id}>
              <th scope="row" className="py-3 pr-3 text-left font-medium">{name(id)}</th>
              {[assigned, overdue, a?.dials, a?.conversations, a?.preview_yeses, a?.intro_booked, a?.pending_closes, a?.won]
                .map((count, index) => <td className="px-2 py-3" key={index}>{count ?? 0}</td>)}
            </tr>)}</tbody>
          </table>
        </div>}
      <p className="text-sm text-muted-foreground">Open and overdue show current assignments. Dials and call results count activity logged in HQ for the selected period. Wins go to the credited rep.</p>
    </Card>

    <details className="rounded-lg border bg-card text-card-foreground">
      <summary className="cursor-pointer p-4 font-medium">All-team pay, handoffs and released leads</summary>
      <SalesTeamCard />
    </details>
  </div>;
}
