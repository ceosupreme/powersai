import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MineProspectsCard } from '@/components/prospects/MineProspectsCard';
import { ProspectCheckupDialog } from '@/components/prospects/ProspectCheckupDialog';
import { FirstTouchDialog } from '@/components/prospects/FirstTouchDialog';
import { LeadList } from '@/components/prospects/LeadList';
import { LeadBoard } from '@/components/prospects/LeadBoard';
import { LeadDetailSheet } from '@/components/prospects/LeadDetailSheet';
import { AddLeadDialog } from '@/components/prospects/AddLeadDialog';
import { ImportLeadsDialog } from '@/components/prospects/ImportLeadsDialog';
import { LeadBulkBar } from '@/components/prospects/LeadBulkBar';
import { MySalesSummary } from '@/components/prospects/MySalesSummary';
import { SalesOverview } from '@/components/prospects/SalesOverview';
import { SalesOffers } from '@/components/prospects/SalesOffers';
import { SalesPlaybook } from '@/components/prospects/LeadScripts';
import { openOpportunities } from '@/lib/salesOverview';
import { MyNextLead } from '@/components/prospects/MyNextLead';
import { Tabs,TabsList,TabsTrigger } from '@/components/ui/tabs';
import { useProjectTypes } from '@/hooks/useProjectTypes';
import { useLeadPeople, useMinerRuns, useProspects, useProspectMutations, type Prospect, type ProspectStatus } from '@/hooks/useProspects';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ChevronDown, Download, KanbanSquare, List, Plus, Search, Upload } from 'lucide-react';
import {
  DEFAULT_FILTERS, LEAD_STAGES, filterLeads, sortLeads, sourceLabel, stageLabel, type LeadFilters, type LeadStage,
} from '@/lib/leads';
import { exportLeadsCsv, exportLeadsPdf } from '@/lib/leadExport';

export default function ProspectDock() {
  const { data: prospects = [], isLoading, isError, refetch } = useProspects();
  const { data: runs = [] } = useMinerRuns(3);
  const { data: types = [] } = useProjectTypes();
  const { data: team = [] } = useLeadPeople();
  const people = useMemo(() => team.filter((x) => x.active), [team]);
  const { promote, moveStage } = useProspectMutations();
  const { user, isAdmin, profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const [tab,setTab]=useState(isAdmin?'overview':'next');
  useEffect(()=>{setTab(isAdmin?'overview':'next');},[isAdmin]);

  const [view, setView] = useState<'list' | 'board'>(() => (typeof window !== 'undefined' && window.innerWidth < 768 ? 'list' : 'board'));
  const [filters, setFilters] = useState<LeadFilters>(DEFAULT_FILTERS);
  const [batchSize, setBatchSize] = useState('20');
  const [openId, setOpenId] = useState<string | null>(params.get('lead'));
  const [findOpen, setFindOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [checkupFor, setCheckupFor] = useState<Prospect | null>(null);
  const [draftFor, setDraftFor] = useState<Prospect | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // All leads remain shared; personal queue priority is not an access filter.
  const effective = filters;
  useEffect(() => { setSelectedIds(new Set()); }, [filters, view, tab]);
  const setF = <K extends keyof LeadFilters>(k: K, v: LeadFilters[K]) => {
    setFilters({ ...effective, [k]: v });
  };

  useEffect(() => {
    const q = params.get('lead');
    if (q && q !== openId) setOpenId(q);
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const names = useMemo(() => {
    const m: Record<string, string> = Object.fromEntries(team.map((p) => [p.id, p.name]));
    if (user?.id && !m[user.id]) m[user.id] = profile?.full_name || profile?.email || 'You';
    return m;
  }, [team, user?.id, profile?.full_name, profile?.email]);

  const nicheLabels = useMemo(() => Object.fromEntries(types.map((t) => [t.id, t.label])), [types]);
  const sources = useMemo(() => [...new Set(prospects.map((p) => sourceLabel(p.source, p.platform)))].sort(), [prospects]);
  const offers = useMemo(() => [...new Set(prospects.map((p) => p.offer).filter(Boolean) as string[])].sort(), [prospects]);
  const visible = useMemo(() => sortLeads(filterLeads(prospects, effective, user?.id ?? null)), [prospects, effective, user?.id]);
  const selectedVisible = visible.filter(p => selectedIds.has(p.id)).map(p => p.id);
  const assignable = openOpportunities(visible).filter(p => !p.assigned_to &&
    !(p.working_until && Date.parse(p.working_until) > Date.now()) && !p.pending_close && !p.pay_level);
  const open = prospects.find((p) => p.id === openId) ?? null;

  const openLead = (p: Prospect | null) => {
    setOpenId(p?.id ?? null);
    const next = new URLSearchParams(params);
    if (p) next.set('lead', p.id); else next.delete('lead');
    setParams(next, { replace: true });
  };

  const move = (p: Prospect, stage: LeadStage) =>
    moveStage.mutate(
      { id: p.id, status: stage as ProspectStatus, label: stageLabel(stage) },
      {
        onSuccess: () => toast({ title: `Moved to ${stageLabel(stage)}` }),
        onError: (e: any) => toast({ title: 'Could not move', description: e?.message, variant: 'destructive' }),
      },
    );

  const doPromote = (p: Prospect) => {
    setBusyId(p.id);
    promote.mutate(p, {
      onSuccess: () => { setBusyId(null); toast({ title: 'Sent to the CRM pipeline' }); },
      onError: (e: any) => { setBusyId(null); toast({ title: 'Could not send to CRM', description: e?.message, variant: 'destructive' }); },
    });
  };

  const lastRun = runs[0];
  const sel = 'h-10 w-full sm:w-auto sm:min-w-36';

  return (
    <div className="p-4 sm:p-6 space-y-5 pb-24 md:pb-6 max-w-7xl mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Sales center</h1>
          <p className="text-sm text-muted-foreground">Work the next lead, compare offers and follow up on time.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tab==='all'&&<DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="h-11" disabled={!visible.length}><Download className="mr-1.5 h-4 w-4" />Export<ChevronDown className="ml-1 h-3.5 w-3.5" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => exportLeadsCsv(visible, names)}>CSV spreadsheet</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void exportLeadsPdf(visible, names)}>PDF call sheet</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>}
          <Button variant="outline" className="h-11" onClick={() => setImportOpen(true)}><Upload className="mr-1.5 h-4 w-4" />Add a list</Button>
          <Button className="h-11" onClick={() => setAddOpen(true)}><Plus className="mr-1.5 h-4 w-4" />Add lead</Button>
        </div>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex h-auto w-fit max-w-full flex-wrap justify-start gap-1">
          {isAdmin&&<TabsTrigger value="overview">Overview</TabsTrigger>}
          <TabsTrigger value="next">My next lead</TabsTrigger>
          <TabsTrigger value="all">All leads</TabsTrigger>
          <TabsTrigger value="offers">Offers</TabsTrigger>
          <TabsTrigger value="guide">Playbook</TabsTrigger>
        </TabsList>
      </Tabs>
      {tab==='offers'?<SalesOffers/>:tab==='guide'?<SalesPlaybook/>:
        isError?<p role="alert">Could not load leads. <Button variant="link" onClick={()=>void refetch()}>Retry</Button></p>:
        isLoading?<p role="status">Loading leads…</p>:
        tab==='overview'&&isAdmin?<SalesOverview leads={prospects} names={names} onOpen={openLead}
          onAssign={()=>{setFilters({...DEFAULT_FILTERS,assigned:'unassigned'});setView('list');setTab('all');}}/>:
        tab==='next'?<><MySalesSummary leads={prospects}/><MyNextLead leads={prospects} names={names} onOpen={openLead} /></>:<>

      {isAdmin && <Collapsible open={findOpen} onOpenChange={setFindOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="h-10 px-2 -ml-2">
            <ChevronDown className={`mr-1.5 h-4 w-4 transition-transform ${findOpen ? '' : '-rotate-90'}`} />Find leads on Google
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 pt-2">
          <MineProspectsCard />
          {lastRun && (
            <p className="text-xs text-muted-foreground">
              Last run: {nicheLabels[lastRun.niche ?? ''] ?? lastRun.niche} · {lastRun.city} · {lastRun.found} found · {lastRun.kept} kept · {lastRun.checked} checked · {lastRun.status}
              {lastRun.error ? ` · ${lastRun.error}` : ''}
            </p>
          )}
        </CollapsibleContent>
      </Collapsible>}

      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={effective.search} onChange={(e) => setF('search', e.target.value)} placeholder="Search name, contact, city or what they said" className="h-11 pl-9 text-base" aria-label="Search leads" />
          </div>
          <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as 'list' | 'board')} variant="outline" className="justify-start">
            <ToggleGroupItem value="list" className="h-11 px-4" aria-label="List view"><List className="mr-1.5 h-4 w-4" />List</ToggleGroupItem>
            <ToggleGroupItem value="board" className="h-11 px-4" aria-label="Board view"><KanbanSquare className="mr-1.5 h-4 w-4" />Board</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Select value={effective.stage} onValueChange={(v) => setF('stage', v as LeadFilters['stage'])}>
            <SelectTrigger className={sel} aria-label="Stage"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All stages</SelectItem>{LEAD_STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={effective.source} onValueChange={(v) => setF('source', v)}>
            <SelectTrigger className={sel} aria-label="Source"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All sources</SelectItem>{sources.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={effective.offer} onValueChange={(v) => setF('offer', v)}>
            <SelectTrigger className={sel} aria-label="Offer"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All offers</SelectItem>{offers.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={effective.assigned} onValueChange={(v) => setF('assigned', v)}>
            <SelectTrigger className={sel} aria-label="Assigned to"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Anyone</SelectItem>
              <SelectItem value="mine">Mine</SelectItem>
              <SelectItem value="unassigned">Unassigned</SelectItem>
              {people.filter((x) => x.id !== user?.id).map((x) => <SelectItem key={x.id} value={x.id}>{x.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={effective.outreach} onValueChange={(v) => setF('outreach', v as LeadFilters['outreach'])}>
            <SelectTrigger className={sel} aria-label="Outreach"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Manual and Auto</SelectItem><SelectItem value="manual">Manual</SelectItem><SelectItem value="auto">Auto</SelectItem></SelectContent>
          </Select>
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {visible.length} of {prospects.length} lead{prospects.length === 1 ? '' : 's'} showing
          {Object.keys(DEFAULT_FILTERS).some(k=>filters[k as keyof LeadFilters]!==DEFAULT_FILTERS[k as keyof LeadFilters])&&
            <Button variant="link" size="sm" onClick={()=>setFilters(DEFAULT_FILTERS)}>Clear filters</Button>}
        </p>
      </div>

      {isAdmin && view==='list' && assignable.length>0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3 text-sm">
          <label htmlFor="lead-batch-size">Unassigned leads in view · {assignable.length}</label>
          <Input className="h-10 w-24" id="lead-batch-size" type="number" min={1} max={500} value={batchSize}
            onChange={e=>setBatchSize(e.target.value)}/>
          <Button variant="outline" disabled={!Number.isInteger(+batchSize)||+batchSize<1||+batchSize>500}
            onClick={()=>setSelectedIds(new Set(assignable.slice(0,+batchSize).map(p=>p.id)))}>
            Select first {Math.max(0,Math.min(+batchSize||0,assignable.length,500))}
          </Button>
          <p className="w-full text-muted-foreground">Review the selection, then choose a rep. Assignments organize the shared team list. They do not restrict access.</p>
        </div>
      )}
      {!visible.length ? (
        <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">
          {prospects.length ? 'No leads match these filters.' : 'No leads yet. Add one, or open "Find leads on Google".'}
        </CardContent></Card>
      ) : view === 'board' ? (
        <LeadBoard leads={visible} names={names} onOpen={openLead} onMove={move} />
      ) : (
        <LeadList
          leads={visible}
          names={names}
          onOpen={openLead}
          selected={selectedIds}
          onToggle={(id) => setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id); else next.add(id);
            return next;
          })}
        />
      )}
      {view === 'list' && (
        <LeadBulkBar selectedIds={selectedVisible} people={people} onClear={() => setSelectedIds(new Set())} />
      )}

      </>}
      <LeadDetailSheet
        prospect={open} people={people} names={names} busy={busyId === open?.id}
        onOpenChange={(v) => !v && openLead(null)} onMove={move}
        onCheckup={setCheckupFor} onDraft={setDraftFor} onPromote={doPromote}
      />
      <AddLeadDialog open={addOpen} onOpenChange={setAddOpen} onAdded={(id) => { setOpenId(id); }} />
      <ImportLeadsDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        people={people}
        names={names}
        onStartCalling={() => setTab('next')}
      />
      <ProspectCheckupDialog prospect={checkupFor} onOpenChange={(v) => !v && setCheckupFor(null)} />
      <FirstTouchDialog prospect={draftFor} onOpenChange={(v) => !v && setDraftFor(null)} />
    </div>
  );
}
