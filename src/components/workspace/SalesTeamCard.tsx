import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLeadPeople, useProspects } from '@/hooks/useProspects';
import { salesRpc, useSalesActivitySummary, useSalesPackages, useSalesSettings } from '@/hooks/useSalesDesk';
import { PAY_LABELS, friendlyTime, paySummaryCsv, salesPay, type PayLevel } from '@/lib/leads';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';

export function SalesTeamCard() {
  const { isAdmin } = useAuth();
  const { data: prospects = [] } = useProspects();
  const { data: team = [] } = useLeadPeople();
  const { data: settings } = useSalesSettings();
  const { data: packages = [] } = useSalesPackages();
  const { data: summary } = useSalesActivitySummary();
  const qc = useQueryClient();
  const [period, setPeriod] = useState<'today' | 'week'>('today');
  const [givingId, setGivingId] = useState<string | null>(null);

  const activePeople = useMemo(() => team.filter((p) => p.active), [team]);
  const names = useMemo(() => Object.fromEntries(team.map((p) => [p.id, p.name])), [team]);
  const pkgNames = useMemo(() => Object.fromEntries(packages.map((p) => [p.id, p.name])), [packages]);

  if (!isAdmin) return null;

  const statsRows = period === 'today' ? (summary?.today_by_person ?? []) : (summary?.range_by_person ?? []);
  const nowMs = Date.now();

  const previewDue = prospects
    .filter((p) => p.preview_by && !p.preview_link && p.status !== 'dead' && !p.do_not_contact)
    .sort((a, b) => Date.parse(a.preview_promised_at || '2099-01-01') - Date.parse(b.preview_promised_at || '2099-01-01'));
  const introToSchedule = prospects.filter((p) => p.status === 'meeting' && p.intro_call && !p.won_confirmed_at);
  const closesToConfirm = prospects.filter((p) => p.pending_close && !p.won_confirmed_at);
  const handoffs = prospects.filter((p) => p.pay_level === 'rep_handed_over' && !p.won_confirmed_at && p.status !== 'dead');

  const staleRows = summary?.stale_released ?? [];

  const wonLeads = prospects.filter((p) => p.won_confirmed_at);
  const payByRep = useMemo(() => {
    if (!settings) return [];
    const map = new Map<string, { repId: string; count: number; expected: number; due: number }>();
    for (const p of wonLeads) {
      const repId = p.closed_by || p.assigned_to || 'unassigned';
      const level = (p.pay_level || 'rep_alone') as PayLevel;
      const calc = salesPay(
        Number(p.won_setup_amount ?? 0),
        Number(p.won_monthly_amount ?? 0),
        level,
        settings,
        p.won_confirmed_at,
        p.client_cancelled_at,
        Number(p.refund_amount ?? 0),
      );
      const cur = map.get(repId) ?? { repId, count: 0, expected: 0, due: 0 };
      cur.count += 1;
      cur.expected += calc.expected;
      cur.due += calc.accrued;
      map.set(repId, cur);
    }
    return [...map.values()].sort((a, b) => b.expected - a.expected);
  }, [wonLeads, settings]);

  const downloadPayCsv = () => {
    if (!settings) return;
    const rows = wonLeads.map((p) => {
      const level = (p.pay_level || 'rep_alone') as PayLevel;
      const calc = salesPay(
        Number(p.won_setup_amount ?? 0),
        Number(p.won_monthly_amount ?? 0),
        level,
        settings,
        p.won_confirmed_at,
        p.client_cancelled_at,
        Number(p.refund_amount ?? 0),
      );
      return [
        p.business_name,
        pkgNames[p.won_package_id ?? ''] ?? '',
        Number(p.won_setup_amount ?? 0).toFixed(2),
        Number(p.won_monthly_amount ?? 0).toFixed(2),
        PAY_LABELS[level] ?? level,
        names[p.closed_by ?? ''] ?? '',
        p.won_confirmed_at ? p.won_confirmed_at.slice(0, 10) : '',
        p.client_cancelled_at ? p.client_cancelled_at.slice(0, 10) : '',
        Number(p.refund_amount ?? 0).toFixed(2),
        calc.expected.toFixed(2),
        calc.accrued.toFixed(2),
      ];
    });
    const blob = new Blob([paySummaryCsv(rows)], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-pay-summary-${summary?.today ?? 'export'}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const giveTo = async (prospectId: string, userId: string) => {
    if (!userId) return;
    setGivingId(prospectId);
    try {
      await salesRpc('hq_lead_bulk_update', {
        p_ids: [prospectId],
        p_action: 'assign',
        p_target_user: userId,
      });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['prospects'] }),
        qc.invalidateQueries({ queryKey: ['sales-activity'] }),
      ]);
      toast({ title: `Assigned to ${names[userId] ?? 'team member'}` });
    } catch (e: any) {
      toast({ title: 'Could not assign', description: e?.message ?? 'Try again.', variant: 'destructive' });
    } finally {
      setGivingId(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Users className="h-5 w-5 text-primary" /> Sales team
        </CardTitle>
        <Tabs value={period} onValueChange={(v) => setPeriod(v as 'today' | 'week')}>
          <TabsList>
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="week">This week</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="py-2 pr-3 font-medium">Person</th>
                <th className="py-2 px-2 font-medium text-right">Dials</th>
                <th className="py-2 px-2 font-medium text-right">Talks</th>
                <th className="py-2 px-2 font-medium text-right">Previews</th>
                <th className="py-2 px-2 font-medium text-right">Intros</th>
                <th className="py-2 px-2 font-medium text-right">Closes</th>
                <th className="py-2 pl-2 font-medium text-right">Won</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {statsRows.length === 0 ? (
                <tr><td colSpan={7} className="py-4 text-center text-muted-foreground">No sales activity yet.</td></tr>
              ) : statsRows.map((r) => (
                <tr key={r.user_id}>
                  <td className="py-2 pr-3 font-medium">{names[r.user_id] ?? 'Team member'}</td>
                  <td className="py-2 px-2 text-right tabular-nums">{r.dials}</td>
                  <td className="py-2 px-2 text-right tabular-nums">{r.conversations}</td>
                  <td className="py-2 px-2 text-right tabular-nums">{r.preview_yeses}</td>
                  <td className="py-2 px-2 text-right tabular-nums">{r.intro_booked}</td>
                  <td className="py-2 px-2 text-right tabular-nums">{r.pending_closes}</td>
                  <td className="py-2 pl-2 text-right tabular-nums">{r.won}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2 border-t pt-4">
          <h3 className="text-sm font-semibold">Waiting on you</h3>
          {!previewDue.length && !introToSchedule.length && !closesToConfirm.length && !handoffs.length ? (
            <p className="text-sm text-muted-foreground">Nothing waiting on you right now.</p>
          ) : (
            <ul className="divide-y text-sm">
              {previewDue.map((p) => {
                const late = p.preview_promised_at && Date.parse(p.preview_promised_at) < nowMs;
                return (
                  <li key={`prev-${p.id}`} className="py-2 flex items-center justify-between gap-2">
                    <Link to={`/prospects?lead=${p.id}`} className="hover:underline font-medium min-w-0 truncate">
                      {p.business_name} · Preview link due{p.preview_promised_at ? ` (${friendlyTime(p.preview_promised_at, p.time_zone || 'America/Los_Angeles')})` : ''}
                    </Link>
                    {late && <Badge variant="destructive">Late</Badge>}
                  </li>
                );
              })}
              {introToSchedule.map((p) => (
                <li key={`intro-${p.id}`} className="py-2">
                  <Link to={`/prospects?lead=${p.id}`} className="hover:underline font-medium">{p.business_name} · Intro call to schedule</Link>
                </li>
              ))}
              {closesToConfirm.map((p) => (
                <li key={`close-${p.id}`} className="py-2">
                  <Link to={`/prospects?lead=${p.id}`} className="hover:underline font-medium">{p.business_name} · Close to confirm</Link>
                </li>
              ))}
              {handoffs.map((p) => (
                <li key={`hand-${p.id}`} className="py-2">
                  <Link to={`/prospects?lead=${p.id}`} className="hover:underline font-medium">{p.business_name} · Hand-off to finish</Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {staleRows.length > 0 && (
          <div className="space-y-2 border-t pt-4">
            <h3 className="text-sm font-semibold">Released as stale (last 7 days)</h3>
            <ul className="divide-y text-sm">
              {staleRows.map((s) => (
                <li key={`${s.prospect_id}-${s.created_at}`} className="py-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <Link to={`/prospects?lead=${s.prospect_id}`} className="font-medium hover:underline">{s.business_name}</Link>
                    <p className="text-xs text-muted-foreground">{s.summary}</p>
                  </div>
                  <select
                    aria-label={`Give ${s.business_name} to`}
                    className="h-9 rounded-md border bg-background px-2 text-xs"
                    defaultValue=""
                    disabled={givingId === s.prospect_id}
                    onChange={(e) => void giveTo(s.prospect_id, e.target.value)}
                  >
                    <option value="">Give to…</option>
                    {activePeople.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-2 border-t pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">Rep pay</h3>
              <p className="text-xs text-muted-foreground">Estimate. Check client payments before paying.</p>
            </div>
            <Button variant="outline" size="sm" className="h-9" disabled={!wonLeads.length} onClick={downloadPayCsv}>
              <Download className="h-3.5 w-3.5 mr-1.5" />Download pay summary (CSV)
            </Button>
          </div>
          {payByRep.length === 0 ? (
            <p className="text-sm text-muted-foreground">No confirmed Won leads yet.</p>
          ) : (
            <ul className="divide-y text-sm">
              {payByRep.map((r) => (
                <li key={r.repId} className="py-2 flex items-center justify-between gap-2">
                  <span className="font-medium">{names[r.repId] ?? 'Unassigned'} ({r.count} won)</span>
                  <span className="tabular-nums text-muted-foreground">
                    Expected ${r.expected.toFixed(2)} · Due so far <strong className="text-foreground">${r.due.toFixed(2)}</strong>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}