import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Loader2, Search } from 'lucide-react';
import { useProjectTypes } from '@/hooks/useProjectTypes';
import { useProspectMutations } from '@/hooks/useProspects';
import { useSalesSettings } from '@/hooks/useSalesDesk';
import { DEFAULT_NO_WEBSITE_TOWNS, NO_WEBSITE_TRADES } from '@/lib/leads';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';

interface NoWebsiteResult {
  found: number;
  kept: number;
  skipped_has_website: number;
  skipped_duplicate: number;
  searches_used: number;
}

export const MineProspectsCard = () => {
  const { data: types = [] } = useProjectTypes();
  const verticals = types.filter((t) => t.is_vertical);
  const { mine } = useProspectMutations();
  const { data: settings } = useSalesSettings();
  const qc = useQueryClient();

  const [mode, setMode] = useState<'no_website' | 'checkup'>('no_website');
  const [selectedTrades, setSelectedTrades] = useState<string[]>(['Painting', 'Roofing']);
  const [otherTrades, setOtherTrades] = useState('');
  const [townsText, setTownsText] = useState(DEFAULT_NO_WEBSITE_TOWNS);
  const [allowOverCap, setAllowOverCap] = useState(false);
  const [runningNoWeb, setRunningNoWeb] = useState(false);
  const [lastNoWeb, setLastNoWeb] = useState<NoWebsiteResult | null>(null);
  const [noWebProgress, setNoWebProgress] = useState<string | null>(null);

  const [niche, setNiche] = useState<string>('');
  const [city, setCity] = useState('');
  const [maxResults, setMaxResults] = useState('20');
  const [progress, setProgress] = useState<string | null>(null);

  const cap = Number((settings as any)?.google_search_monthly_cap ?? 900) || 900;
  const { data: usedThisMonth = 0 } = useQuery({
    queryKey: ['miner-monthly-searches'],
    queryFn: async () => {
      const nowPt = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
      const start = new Date(Date.UTC(nowPt.getFullYear(), nowPt.getMonth(), 1, 8, 0, 0)).toISOString();
      const { data, error } = await (supabase as any).from('miner_runs').select('searches_used').gte('created_at', start);
      if (error) throw error;
      return (data ?? []).reduce((s: number, r: any) => s + Number(r.searches_used ?? 0), 0);
    },
  });

  const allTrades = useMemo(() => {
    const extra = otherTrades.split(',').map((s) => s.trim()).filter(Boolean);
    return [...new Set([...selectedTrades, ...extra])];
  }, [selectedTrades, otherTrades]);

  const towns = useMemo(() => townsText.split(',').map((s) => s.trim()).filter(Boolean), [townsText]);
  const maxSearches = allTrades.length * towns.length * 3;
  const wouldExceed = usedThisMonth + maxSearches > cap;

  const toggleTrade = (trade: string) =>
    setSelectedTrades((prev) => (prev.includes(trade) ? prev.filter((t) => t !== trade) : [...prev, trade]));

  const runNoWebsite = async () => {
    if (!allTrades.length || !towns.length) {
      toast({ title: 'Pick at least one trade and one town', variant: 'destructive' });
      return;
    }
    if (wouldExceed && !allowOverCap) {
      toast({ title: 'Over monthly free amount', description: `Tick "Go past the free amount" to run.`, variant: 'destructive' });
      return;
    }
    setRunningNoWeb(true);
    setLastNoWeb(null);
    // One town per request, so a big search never runs past the server's time limit
    // and every finished town's searches are counted even if a later town fails.
    const total: NoWebsiteResult = { found: 0, kept: 0, skipped_has_website: 0, skipped_duplicate: 0, searches_used: 0 };
    try {
      for (let i = 0; i < towns.length; i++) {
        setNoWebProgress(`Searching ${towns[i]} (${i + 1} of ${towns.length})`);
        const { data, error } = await supabase.functions.invoke('mine-prospects', {
          body: { mode: 'no_website', trades: allTrades, towns: [towns[i]], allow_over_cap: allowOverCap },
        });
        if (error) throw new Error(error.message);
        if ((data as any)?.error) throw new Error(String((data as any).error));
        total.found += Number((data as any).found ?? 0);
        total.kept += Number((data as any).kept ?? 0);
        total.skipped_has_website += Number((data as any).skipped_has_website ?? 0);
        total.skipped_duplicate += Number((data as any).skipped_duplicate ?? 0);
        total.searches_used += Number((data as any).searches_used ?? 0);
        setLastNoWeb({ ...total });
      }
      toast({ title: `Kept ${total.kept} no-website leads`, description: `${total.found} found · ${total.searches_used} Google searches used` });
    } catch (e: any) {
      toast({ title: total.kept ? `Stopped early. Kept ${total.kept} leads so far` : 'Could not find leads', description: e?.message ?? 'Try again.', variant: 'destructive' });
    } finally {
      setRunningNoWeb(false);
      setNoWebProgress(null);
      void qc.invalidateQueries({ queryKey: ['prospects'] });
      void qc.invalidateQueries({ queryKey: ['miner_runs'] });
      void qc.invalidateQueries({ queryKey: ['miner-monthly-searches'] });
    }
  };

  const run = () => {
    if (!niche || !city.trim()) {
      toast({ title: 'Pick a niche and a city', variant: 'destructive' });
      return;
    }
    setProgress('Starting…');
    mine.mutate(
      { niche, city: city.trim(), max_results: Number(maxResults), onProgress: setProgress },
      {
        onSuccess: (r) => {
          setProgress(null);
          void qc.invalidateQueries({ queryKey: ['miner-monthly-searches'] });
          toast({
            title: `Mined ${r.kept} prospects`,
            description: `${r.found} found · ${r.kept} kept · ${r.checked} checked${r.errors.length ? ` · ${r.errors.length} failed` : ''}`,
          });
        },
        onError: (e: any) => {
          setProgress(null);
          toast({ title: 'Mining failed', description: e?.message, variant: 'destructive' });
        },
      },
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Search className="w-4 h-4" /> Find leads
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={mode} onValueChange={(v) => setMode(v as 'no_website' | 'checkup')}>
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="no_website" className="flex-1 sm:flex-initial">No website (default)</TabsTrigger>
            <TabsTrigger value="checkup" className="flex-1 sm:flex-initial">Businesses with a website (checkup)</TabsTrigger>
          </TabsList>
        </Tabs>

        {mode === 'no_website' ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs">Trades (tap to pick)</Label>
              <div className="flex flex-wrap gap-1.5">
                {NO_WEBSITE_TRADES.map((trade) => {
                  const active = selectedTrades.includes(trade);
                  return (
                    <Button
                      key={trade}
                      type="button"
                      size="sm"
                      variant={active ? 'default' : 'outline'}
                      className="h-9"
                      onClick={() => toggleTrade(trade)}
                    >
                      {trade}
                    </Button>
                  );
                })}
              </div>
              <Input
                value={otherTrades}
                onChange={(e) => setOtherTrades(e.target.value)}
                placeholder="Other trades (comma separated)"
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="find-towns" className="text-xs">Towns (comma separated, CA)</Label>
              <Input
                id="find-towns"
                value={townsText}
                onChange={(e) => setTownsText(e.target.value)}
                className="h-10"
              />
            </div>

            <p className="text-sm text-muted-foreground">
              This will use up to <strong>{maxSearches}</strong> Google searches. <strong>{usedThisMonth}</strong> of {cap} used this month.
            </p>

            {wouldExceed && (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={allowOverCap} onCheckedChange={(v) => setAllowOverCap(v === true)} />
                Go past the free amount
              </label>
            )}

            <Button onClick={() => void runNoWebsite()} disabled={runningNoWeb || (wouldExceed && !allowOverCap)} className="h-11 w-full sm:w-auto">
              {runningNoWeb && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Find no-website leads
            </Button>

            {lastNoWeb && (
              <div className="rounded-md border p-3 text-sm space-y-1">
                <p className="font-medium">{noWebProgress ?? 'Finished'}</p>
                <p className="text-muted-foreground">
                  {lastNoWeb.found} found · {lastNoWeb.kept} kept · {lastNoWeb.skipped_has_website} skipped (has a website) · {lastNoWeb.skipped_duplicate} skipped (already in HQ) · {lastNoWeb.searches_used} searches used
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Niche</Label>
                <Select value={niche} onValueChange={setNiche}>
                  <SelectTrigger><SelectValue placeholder="Select vertical" /></SelectTrigger>
                  <SelectContent>
                    {verticals.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Carlsbad" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Max results</Label>
                <Select value={maxResults} onValueChange={setMaxResults}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[10, 20, 30, 40].map((n) => (
                      <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={run} disabled={mine.isPending} className="w-full sm:w-auto">
                {mine.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Run checkup search
              </Button>
              {progress && <span className="text-xs text-muted-foreground">{progress}</span>}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Pulls operating businesses with 3+ Google reviews, then runs a cold checkup on each.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};