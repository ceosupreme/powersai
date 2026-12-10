import { PainUsageBadge } from '@/components/pipeline/PainUsageBadge';
import { splitShelf, isCurrentDoc, SHELF_LABELS } from '@/lib/brandDocs';
import { ProductRunStart } from '@/components/content-studio/ProductRunStart';
import { EditCrmRecord } from '@/components/crm/EditCrmRecord';
import { ReactNode, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { BarChart3, CalendarCheck, Clapperboard, DollarSign, ExternalLink, Flag, Gauge, Home, Inbox, LineChart as LineChartIcon, Loader2, Pencil, Plus, Settings2, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBrandPulse } from '@/hooks/useBrandPulse';
import { AgentsOnBrand } from '@/components/agent-desk/AgentsOnBrand';
import { DailyPostsSection } from '@/components/daily-posts/DailyPostsSection';
import { NextSevenDaysCalendar } from '@/components/content/NextSevenDaysCalendar';
import { BrandSlotSettingsCard } from '@/components/content/BrandSlotSettingsCard';
import { BrandDriveFiles, DriveLink } from '@/components/drive/DrivePreview';
import { FEED_ICON, LatestWork, ScoreRing, SectionHeading, ShowMore, StatusChip, SubjectSheet, SubjectTiles, PathSegments, type Subject } from './overview/BrandDashboard';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/utils/formatting';
import {
  CHANNEL_STATUSES, jobByTarget, useBrandChannels, useBrandIntel, useBrandKitAssetsView,
  useBrandWorkSummary, useKnowledgeRows, useProjectDocuments, useProjectJobs, useProjectProducts,
  useUpdateBrandChannel, type BrandChannel, type KnowledgeRow,
} from '@/hooks/useBrandWorkspace';
import { priorityLabel } from '@/hooks/useNextTen';
import { useApproveItem, useAdvanceStage, useProductionBoardItems, canApprove, type BoardItem } from '@/hooks/useContentProduction';
import { ProductionItemCard } from '@/components/content/ProductionItemCard';
import { ContentWorkflowDialog } from '@/components/content/ContentWorkflowDialog';
import { RevenueLaneCard } from './RevenueLaneCard';
import { BrandWeeklyNumbers } from './BrandWeeklyNumbers';
import { WebsiteWeekSection } from './overview/WebsiteWeek';
import { ActionInstructionDialog } from './ActionInstructionDialog';
import { TaskExplainer } from '@/components/tasks/TaskExplainer';
import { STAGE_LABELS, nextStageForFormat } from '@/components/content/contentStages';
import { useFoundationScores } from '@/components/foundation-audit/useFoundationScores';
import { useUpsertFoundationItemStatus } from '@/hooks/useFoundationItemStatus';
import { laneScore } from '@/lib/effectiveFoundation';
import { getSignedUrl } from '@/hooks/useBrandKit';
import { BrandKitLink } from './BrandKitLink';
import { PRIORITY_CHIP } from '@/components/portfolio/AllBrandsWaitingStrip';
import {
  dimensionShelf, isApprovalReady, isChannelStale, pipelineHref, platformLabel, relativeTime,
} from '@/lib/ownerWork';
import { CreatePipelineDialog, contentItemFromPain, type PipelineRequest } from '@/components/pipeline/CreatePipelineDialog';
import { PlaybooksTab } from './PlaybooksTab';
import { BusinessPathTab } from './BusinessPathTab';
import { SetupTab } from './SetupTab';
import { ScreenshotStatsDialog, StatsHistory, latestLine } from './ChannelStats';
import { useChannelStats } from '@/hooks/useBrandSetup';
import { composePipeline, outletToDestination, productTypeForFormat, productTypeForName } from '@/lib/pipelineComposer';

export const WORKSPACE_TABS = [
  { key: 'overview', label: 'Today', description: 'What needs you now, what is coming up, and how this brand is doing.' },
  { key: 'content', label: 'Content', description: 'Every idea, scheduled piece, piece in production and published piece for this brand.' },
  { key: 'avenues', label: 'Income streams', description: 'Each way this brand can earn, and which ones are running.' },
  { key: 'products', label: 'Products', description: 'Products and services, their status, and the work to launch them.' },
  { key: 'channels', label: 'Social accounts', description: 'Pages, followers, posting activity and account details.' },
  { key: 'intel', label: 'Audience research', description: 'Who the audience is, what they ask, and scored content ideas built from it.' },
  { key: 'path', label: 'Business path', description: 'The 8 stages this brand moves through, where it stands now and the next steps.' },
  { key: 'setup', label: 'Accounts', description: 'Which brand accounts and profiles are ready and which still need setting up.' },
  { key: 'playbooks', label: 'Guides', description: 'The instructions HQ follows for repeatable, quality work.' },
  { key: 'assets', label: 'Files', description: 'Brand files, links and reference documents.' },
] as const;

/** The five sections of a brand page. Each one holds one or more of the tabs above. */
export const WORKSPACE_SECTIONS = [
  { key: 'today', label: 'Today', hint: 'Needs you now', icon: Home, tabs: ['overview'] },
  { key: 'content', label: 'Content', hint: 'Ideas to published', icon: Clapperboard, tabs: ['content'] },
  { key: 'revenue', label: 'Revenue', hint: 'Income and products', icon: DollarSign, tabs: ['avenues', 'products'] },
  { key: 'audience', label: 'Audience', hint: 'Accounts and research', icon: Users, tabs: ['channels', 'intel'] },
  { key: 'setup', label: 'Setup', hint: 'Path, guides, files', icon: Settings2, tabs: ['path', 'setup', 'playbooks', 'assets'] },
] as const;
type TabKey = (typeof WORKSPACE_TABS)[number]['key'];

const dash = (v: unknown) => (v == null || v === '' ? '—' : String(v));

export function BrandWorkspace({
  projectId,
  isAdmin,
  overallScore,
  nextTen,
  pillars,
  setup,
  brandName,
}: {
  projectId: string;
  brandName?: string;
  isAdmin: boolean;
  overallScore: number | null | undefined;
  nextTen: ReactNode;
  pillars: ReactNode;
  setup: ReactNode;
}) {
  const [params, setParams] = useSearchParams();
  const tabs = WORKSPACE_TABS;
  const raw = params.get('tab');
  const tab: TabKey = (tabs.find((t) => t.key === raw)?.key ?? 'overview') as TabKey;
  const select = (key: TabKey) => {
    const next = new URLSearchParams(params);
    if (key === 'overview') next.delete('tab');
    else next.set('tab', key);
    setParams(next, { replace: true });
  };
  const section = WORKSPACE_SECTIONS.find((sec) => (sec.tabs as readonly string[]).includes(tab)) ?? WORKSPACE_SECTIONS[0];

  return (
    <div className="space-y-5">
      <nav aria-label="Brand sections" className="grid grid-cols-5 gap-1 rounded-xl border border-border bg-card p-1">
        {WORKSPACE_SECTIONS.map((sec) => {
          const on = sec.key === section.key;
          const Icon = sec.icon;
          return (
            <button
              key={sec.key}
              type="button"
              aria-current={on ? 'page' : undefined}
              onClick={() => select(sec.tabs[0] as TabKey)}
              className={cn(
                'flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 transition-colors',
                on ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              <span className="text-xs font-semibold leading-tight sm:text-sm">{sec.label}</span>
              <span className={cn('hidden text-[11px] leading-tight sm:block', on ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{sec.hint}</span>
            </button>
          );
        })}
      </nav>

      {section.tabs.length > 1 && (
        <div role="tablist" aria-label={section.label} className="flex flex-wrap gap-2">
          {section.tabs.map((k) => {
            const t = tabs.find((x) => x.key === k)!;
            return (
              <button
                key={k}
                role="tab"
                type="button"
                aria-selected={tab === k}
                onClick={() => select(k as TabKey)}
                className={cn(
                  'min-h-10 rounded-full border px-4 text-sm font-medium transition-colors',
                  tab === k ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      )}

      <p className="text-sm text-muted-foreground" role="status">
        {tabs.find((t) => t.key === tab)?.description}
      </p>

      {tab === 'overview' && (
        <OverviewTab projectId={projectId} brandName={brandName ?? 'This brand'} overallScore={overallScore} nextTen={nextTen} pillars={pillars} setup={setup} onOpenTab={(k) => select((tabs.find((t) => t.key === k)?.key ?? 'overview') as TabKey)} />
      )}
      {tab === 'path' && <BusinessPathTab projectId={projectId} isAdmin={isAdmin} />}
      {tab === 'setup' && <SetupTab projectId={projectId} canEdit={isAdmin} />}
      {tab === 'channels' && <ChannelsTab projectId={projectId} isAdmin={isAdmin} />}
      {tab === 'avenues' && <AvenuesTab projectId={projectId} canEdit={isAdmin} />}
      {tab === 'products' && <ProductsTab projectId={projectId} />}
      {tab === 'content' && <ContentTab projectId={projectId} />}
      {tab === 'intel' && <IntelTab projectId={projectId} />}
      {tab === 'playbooks' && <PlaybooksTab projectId={projectId} />}
      {tab === 'assets' && <AssetsTab projectId={projectId} />}
    </div>
  );
}

function Loading() {
  return <div className="py-8 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
}
function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <p role="status" className="text-sm text-destructive">
      This section could not be loaded. <button className="underline" onClick={onRetry}>Try again</button>
    </p>
  );
}

// ---------------- Overview ----------------
function OverviewTab({
  projectId, brandName, overallScore, nextTen, pillars, setup, onOpenTab,
}: { projectId: string; brandName: string; overallScore: number | null | undefined; nextTen: ReactNode; pillars: ReactNode; setup: ReactNode; onOpenTab: (key: string) => void }) {
  const { user } = useAuth();
  const summary = useBrandWorkSummary(projectId);
  const pulse = useBrandPulse(projectId, user?.id);
  const listSize = useQuery({
    queryKey: ['brand-workspace', 'list-size', projectId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('project_kpi_values')
        .select('kpi_key,actual,week_start')
        .eq('project_id', projectId)
        .not('actual', 'is', null)
        .or('kpi_key.ilike.%email%,kpi_key.ilike.%list%')
        .order('week_start', { ascending: false })
        .limit(1);
      if (error) throw error;
      return data?.[0]?.actual == null ? null : Number(data[0].actual);
    },
  });
  const [reviewPostId, setReviewPostId] = useState<string | null>(null);
  const [standaloneActionId, setStandaloneActionId] = useState<string | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const s = summary.data;
  const p = pulse.data;
  const firstAction = s?.waitingActions[0];
  const firstContent = s?.waitingContent[0];
  const restActions = s?.waitingActions.slice(1) ?? [];

  const stepButton = (a: NonNullable<typeof firstAction>, size?: 'sm') => a.jobId
    ? <Button size={size} className="min-h-11" asChild><Link to={pipelineHref(projectId, a.jobId, a.id)}>Open step & instructions</Link></Button>
    : <Button size={size} className="min-h-11" variant="outline" onClick={() => setStandaloneActionId(a.id)}>Open instructions</Button>;
  const explain = (a: NonNullable<typeof firstAction>) => ({
    title: a.title, detail: a.detail, why: a.why, ownerKind: a.ownerKind, minutes: a.minutes,
    priority: priorityLabel(a.priorityRank) === '—' ? null : priorityLabel(a.priorityRank),
    dueDate: a.dueDate, pillar: a.pillar, status: a.status, projectId, brand: brandName,
    facts: a.facts, outputUrl: a.outputUrl, jobId: a.jobId, stepId: a.id,
  });

  return (
    <div className="space-y-8 text-[15px]">
      {/* 1. Header strip */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-4">
          <ScoreRing score={overallScore} />
          <div className="min-w-0 flex-1 space-y-1.5">
            <h2 className="text-lg sm:text-xl font-bold text-foreground break-words">{brandName}</h2>
            {pulse.isLoading ? <p className="text-sm text-muted-foreground">Checking recent activity…</p>
              : p ? <><StatusChip status={p.status} /><p className="text-sm text-muted-foreground leading-snug">{p.reason}</p></>
              : <p className="text-sm text-muted-foreground">Recent activity could not be loaded.</p>}
          </div>
        </div>
        {p && (p.path.placed && p.path.stageCount > 0 ? (
          <button type="button" onClick={() => onOpenTab('path')} className="block w-full space-y-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">Stage {p.path.stageNumber} of {p.path.stageCount}: {p.path.stageName}</p>
              <span className="text-xs text-muted-foreground shrink-0">{p.path.done} of {p.path.total} steps</span>
            </div>
            <PathSegments segments={p.path.segments} current={p.path.stageNumber} />
          </button>
        ) : (
          <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground"><Flag className="inline h-4 w-4 mr-1" />Not placed on the path yet.</p>
            <Button variant="outline" className="min-h-11" onClick={() => onOpenTab('path')}>Open Business path</Button>
          </div>
        ))}
        <div className="rounded-xl border border-primary/40 bg-primary/5 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary mb-1">Next move</p>
          {summary.isLoading ? <Loading /> : summary.isError ? <LoadError onRetry={() => summary.refetch()} /> :
          firstAction ? (
            <TaskExplainer defaultOpen task={explain(firstAction)}
              header={<p className="font-semibold text-foreground">{firstAction.title}</p>}
              actions={<div className="mt-3">{stepButton(firstAction)}</div>} />
          ) : firstContent ? <div className="space-y-2">
            <p className="font-semibold">{firstContent.title}</p>
            <p className="text-sm text-muted-foreground">This post is ready for review. Check its work and approval requirements first.</p>
            <Button className="min-h-11" onClick={() => setReviewPostId(firstContent.id)}>Review this post</Button>
          </div> : <p className="text-sm text-muted-foreground">No step is ready right now. Open Setup for the Business path and Accounts.</p>}
        </div>
      </section>

      {/* 2. Subject tiles */}
      <section className="space-y-3">
        <SectionHeading icon={Gauge} title="How it's doing" aside={<span className="text-xs text-muted-foreground">Tap a tile for details</span>} />
        {pulse.isLoading ? <Loading /> : pulse.isError ? <LoadError onRetry={() => pulse.refetch()} /> :
          p && <SubjectTiles pulse={p} onOpen={setSubject} onOpenTab={onOpenTab} />}
      </section>

      {/* 2b. Daily finished posts */}
      <DailyPostsSection projectIds={[projectId]} singleBrand title="Posts" />

      {/* 3. Latest work */}
      <AgentsOnBrand brandId={projectId} counts={p?.agents} loading={pulse.isLoading} error={pulse.isError} />
      <section className="space-y-3">
        <SectionHeading icon={FEED_ICON} title="Latest work" />
        {pulse.isLoading ? <Loading /> : p && <LatestWork feed={p.feed} projectId={projectId} onOpenTab={onOpenTab} />}
      </section>

      {/* 4. Existing content, organised */}
      <section className="space-y-3">
        <SectionHeading icon={Inbox} title="Also waiting on you" tone="text-gold" aside={s ? <Badge variant="secondary">{Math.max(0, s.waitingCount - (firstAction || firstContent ? 1 : 0))}</Badge> : null} />
        {summary.isLoading ? <Loading /> : summary.isError ? <LoadError onRetry={() => summary.refetch()} /> :
          !s || (restActions.length === 0 && s.waitingContent.length === (firstAction ? 0 : Math.min(1, s.waitingContent.length))) ? (
            <p className="text-sm text-muted-foreground">Nothing else is waiting on you for this brand.</p>
          ) : (
            <ShowMore height="max-h-[22rem]">
              <ul className="divide-y divide-border rounded-xl border border-border bg-card px-3">
                {restActions.map((a) => (
                  <li key={a.id} className="py-3">
                    <TaskExplainer task={explain(a)}
                      header={<>
                        <p className="text-sm text-foreground font-medium">{a.title}</p>
                        <div className="mt-1 flex gap-1.5 flex-wrap">
                          <Badge variant="outline" className={cn('text-xs', PRIORITY_CHIP[a.priorityRank])}>
                            {priorityLabel(a.priorityRank) === '—' ? 'No priority' : priorityLabel(a.priorityRank)}
                          </Badge>
                        </div>
                      </>}
                      actions={<div className="mt-2">{stepButton(a, 'sm')}</div>} />
                  </li>
                ))}
                {s.waitingContent.filter((c) => firstAction || c.id !== firstContent?.id).map((c) => (
                  <li key={c.id} className="py-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-foreground">{c.title}</p>
                      <div className="mt-1 flex gap-1.5 flex-wrap">
                        <Badge variant="outline" className="text-xs">Ready to approve</Badge>
                        <Badge variant="secondary" className="text-xs">Quality {dash(c.quality_score)}</Badge>
                      </div>
                    </div>
                    <Button size="sm" className="min-h-11" onClick={() => setReviewPostId(c.id)}>Review the post & approve</Button>
                  </li>
                ))}
              </ul>
            </ShowMore>
          )}
      </section>

      <section className="space-y-3">
        <SectionHeading icon={CalendarCheck} title="This week's plan" />
        <ShowMore>{nextTen}</ShowMore>
      </section>

      <section className="space-y-3">
        <SectionHeading icon={BarChart3} title="Scores by area" tone="text-subject-audience" />
        <ShowMore>{pillars}</ShowMore>
      </section>

      <section className="space-y-3">
        <SectionHeading icon={LineChartIcon} title="Weekly numbers" tone="text-subject-output" />
        <ShowMore><BrandWeeklyNumbers projectId={projectId} /></ShowMore>
      </section>

      {/* Supreme Team Media's own site numbers: kept low and quiet on purpose. */}
      <WebsiteWeekSection projectId={projectId} />

      {setup}
      {p && <SubjectSheet subject={subject} pulse={p} projectId={projectId} brandName={brandName} listSize={listSize.data ?? null} onClose={() => setSubject(null)} onOpenTab={(t) => { setSubject(null); onOpenTab(t); }} />}
      <ActionInstructionDialog projectId={projectId} projectName={brandName} actionId={standaloneActionId} onClose={() => setStandaloneActionId(null)} />
      <ContentWorkflowDialog projectId={projectId} itemId={reviewPostId} onClose={() => setReviewPostId(null)} />
    </div>
  );
}

// ---------------- Channels ----------------
function ChannelsTab({ projectId, isAdmin }: { projectId: string; isAdmin: boolean }) {
  const { data = [], isLoading, isError, refetch } = useBrandChannels(projectId);
  const methods = useKnowledgeRows(data.map((c) => c.destination_method_id));
  const [open, setOpen] = useState<BrandChannel | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [shots, setShots] = useState(false);
  const stats = useChannelStats(data.map((c) => c.id));

  if (isLoading) return <Loading />;
  if (isError) return <LoadError onRetry={() => refetch()} />;

  return (
    <>
      {isAdmin && (
        <div className="mb-3">
          <Button size="sm" variant="outline" onClick={() => setShots(true)}>Update from screenshots</Button>
        </div>
      )}
      <ScreenshotStatsDialog open={shots} onClose={() => setShots(false)} projectId={projectId} channels={data} />
      {!data.length && <p className="text-sm text-muted-foreground">No channels recorded for this brand.</p>}
      <ul className="space-y-2">
        {data.map((c) => {
          const stale = isChannelStale(c);
          const m = c.destination_method_id ? methods.data?.get(c.destination_method_id) : null;
          return (
            <li key={c.id} className="rounded-none border-l-4 border-signal-green bg-card border-y border-r border-border">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setOpen(c)}
                onKeyDown={(e) => { if (e.key === 'Enter') setOpen(c); }}
                className="p-3 grid gap-2 md:grid-cols-[1.4fr_0.8fr_0.5fr_1fr_0.7fr_0.9fr_0.8fr_1.2fr_auto] md:items-center cursor-pointer hover:bg-muted/30"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{platformLabel(c.platform)}</p>
                  <p className="text-xs text-muted-foreground truncate">{c.handle || c.account_label || '—'}</p>
                  {latestLine(stats.data?.get(c.id)?.[0]) && (
                    <p className="text-xs text-foreground">{latestLine(stats.data?.get(c.id)?.[0])}</p>
                  )}
                </div>
                <div className="text-sm">
                  <span className="capitalize">{c.status.replace(/_/g, ' ')}</span>
                  {stale && <span className="ml-1 font-semibold text-destructive">STALE</span>}
                </div>
                <div className="text-sm"><span className="md:hidden text-muted-foreground">Level </span>{dash(c.content_level)}</div>
                <div className="text-sm">
                  <span className="md:hidden text-muted-foreground">Followers </span>
                  {c.followers == null ? '—' : c.followers.toLocaleString()}
                  {c.follower_date && <span className="text-xs text-muted-foreground"> ({c.follower_date})</span>}
                </div>
                <div className="text-sm">{c.cadence_target == null ? '—' : `${Number(c.cadence_target)}/wk`}</div>
                <div className="text-sm"><span className="md:hidden text-muted-foreground">Last post </span>{relativeTime(c.last_post_at)}</div>
                <div className="text-sm capitalize">{dash(c.scheduler)}</div>
                <div className="text-xs text-muted-foreground min-w-0 truncate">{m ? `${m.title}${m.version ? ` v${m.version}` : ''}` : '—'}</div>
                {isAdmin ? (
                  <Button
                    size="sm" variant="ghost" className="justify-self-start"
                    aria-label={`Edit ${platformLabel(c.platform)}`}
                    onClick={(e) => { e.stopPropagation(); setEditing((x) => (x === c.id ? null : c.id)); }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                ) : <span />}
              </div>
              {isAdmin && editing === c.id && <ChannelEditor channel={c} onDone={() => setEditing(null)} />}
            </li>
          );
        })}
      </ul>
      <ChannelDrawer channel={open} stats={open ? stats.data?.get(open.id) ?? [] : []} canEdit={isAdmin} method={open?.destination_method_id ? methods.data?.get(open.destination_method_id) ?? null : null} onClose={() => setOpen(null)} />
    </>
  );
}

function ChannelEditor({ channel, onDone }: { channel: BrandChannel; onDone: () => void }) {
  const update = useUpdateBrandChannel();
  const [draft, setDraft] = useState({
    status: channel.status,
    content_level: channel.content_level == null ? '' : String(channel.content_level),
    cadence_target: channel.cadence_target == null ? '' : String(channel.cadence_target),
    handle: channel.handle ?? '',
    url: channel.url ?? '',
  });
  const save = async () => {
    const cadence = draft.cadence_target.trim() === '' ? null : Number(draft.cadence_target);
    if (cadence != null && (!Number.isFinite(cadence) || cadence < 0)) return toast.error('Cadence must be a number');
    try {
      await update.mutateAsync({
        id: channel.id,
        patch: {
          status: draft.status,
          content_level: draft.content_level ? Number(draft.content_level) : null,
          cadence_target: cadence,
          handle: draft.handle.trim() || null,
          url: draft.url.trim() || null,
        },
      });
      toast.success('Channel saved');
      onDone();
    } catch (e: any) {
      toast.error(e?.message ?? 'Could not save the channel');
    }
  };
  return (
    <div className="p-3 pt-0 grid gap-2 sm:grid-cols-2 lg:grid-cols-6 items-end">
      <label className="text-xs space-y-1">Status
        <Select value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v })}>
          <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
          <SelectContent>{CHANNEL_STATUSES.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}</SelectContent>
        </Select>
      </label>
      <label className="text-xs space-y-1">Level
        <Select value={draft.content_level || 'none'} onValueChange={(v) => setDraft({ ...draft, content_level: v === 'none' ? '' : v })}>
          <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">—</SelectItem>
            {['1', '2', '3'].map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </label>
      <label className="text-xs space-y-1">Posts per week
        <Input className="h-9" inputMode="decimal" value={draft.cadence_target} onChange={(e) => setDraft({ ...draft, cadence_target: e.target.value })} />
      </label>
      <label className="text-xs space-y-1">Handle
        <Input className="h-9" value={draft.handle} onChange={(e) => setDraft({ ...draft, handle: e.target.value })} />
      </label>
      <label className="text-xs space-y-1">URL
        <Input className="h-9" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
      </label>
      <div className="flex gap-2">
        <Button size="sm" onClick={save} disabled={update.isPending}>Save</Button>
        <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </div>
  );
}

function ChannelDrawer({ channel, stats, canEdit, method, onClose }: { channel: BrandChannel | null; stats: import('@/hooks/useBrandSetup').ChannelStatRow[]; canEdit: boolean; method: KnowledgeRow | null; onClose: () => void }) {
  const navigate = useNavigate();
  const [creatingPlan, setCreatingPlan] = useState(false);
  const setUp = async () => {
    if (!channel || !canEdit || creatingPlan) return;
    setCreatingPlan(true);
    try {
      const { jobId } = await composePipeline({
        project_id: channel.project_id, kind: 'channel_setup',
        title: 'Set up ' + platformLabel(channel.platform),
        target_key: channel.id, channel_method_id: channel.destination_method_id,
        level: 1, goal_text: 'Set up ' + platformLabel(channel.platform) + ' for this brand',
      });
      toast.success('Setup plan saved. Opening your first step.');
      onClose();
      navigate(pipelineHref(channel.project_id, jobId));
    } catch (error: any) {
      toast.error(error?.message ?? 'Could not make the account setup plan.');
    } finally { setCreatingPlan(false); }
  };
  const placements = useQuery({
    queryKey: ['brand-workspace', 'channel-placements', channel?.id],
    enabled: !!channel,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('content_placements')
        .select('id,channel,account_label,status,live_url,verified_at,scheduled_for,created_at')
        .eq('project_id', channel!.project_id)
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      const keys = [channel!.platform, platformLabel(channel!.platform), channel!.account_label]
        .filter(Boolean).map((k) => String(k).toLowerCase());
      return ((data ?? []) as any[])
        .filter((p) => keys.includes(String(p.channel ?? '').toLowerCase()) || keys.includes(String(p.account_label ?? '').toLowerCase()))
        .slice(0, 5);
    },
  });
  return (
    <Sheet open={!!channel} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        {channel && (
          <>
            <SheetHeader>
              <SheetTitle>{platformLabel(channel.platform)}</SheetTitle>
              <SheetDescription>{channel.handle || channel.account_label || 'No handle recorded'}</SheetDescription>
            </SheetHeader>
            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              {([
                ['Status', channel.status.replace(/_/g, ' ') + (isChannelStale(channel) ? ' · STALE' : '')],
                ['Posting level (1 light, 3 full)', dash(channel.content_level)],
                ['Account', dash(channel.account_label)],
                ['Followers', channel.followers == null ? '—' : `${channel.followers.toLocaleString()}${channel.follower_date ? ` (${channel.follower_date})` : ''}`],
                ['Posts per week', channel.cadence_target == null ? '—' : `${Number(channel.cadence_target)} per week`],
                ['Last post', relativeTime(channel.last_post_at)],
                ['Posting tool', dash(channel.scheduler)],
                ['URL', dash(channel.url)],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="text-foreground break-words">{v}</dd>
                </div>
              ))}
            </dl>
            {channel.notes && <p className="mt-3 text-sm text-muted-foreground whitespace-pre-wrap">{channel.notes}</p>}
            <div className="mt-5">
              <h4 className="text-sm font-semibold">How-to guide used</h4>
              {method ? (
                <div className="mt-1 text-sm">
                  <p className="font-medium">{method.title}{method.version ? ` v${method.version}` : ''}</p>
                  <p className="text-muted-foreground whitespace-pre-wrap">{method.summary ?? 'No summary yet.'}</p>
                </div>
              ) : <p className="text-sm text-muted-foreground">No governing method set.</p>}
            </div>
            {canEdit ? <StatsHistory channelId={channel.id} rows={stats} /> : (
              <ul className="mt-5 space-y-1 text-sm">{stats.slice(0, 5).map((r) => <li key={r.id}>{latestLine(r)}</li>)}</ul>
            )}
            <div className="mt-5">
              <h4 className="text-sm font-semibold">Recent placements</h4>
              {placements.isLoading ? <Loading /> : (placements.data ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No placements on this channel yet.</p>
              ) : (
                <ul className="mt-1 space-y-1 text-sm">
                  {placements.data!.map((p) => (
                    <li key={p.id} className="flex justify-between gap-2">
                      <span className="capitalize">{String(p.status).replace(/_/g, ' ')}</span>
                      <span className="text-xs text-muted-foreground">{relativeTime(p.verified_at ?? p.scheduled_for ?? p.created_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {channel.url && (
              <Button className="mt-6 w-full" asChild>
                <a href={channel.url} target="_blank" rel="noreferrer">Open <ExternalLink className="h-4 w-4 ml-1" /></a>
              </Button>
            )}
            {canEdit && <Button variant="outline" className="mt-3 w-full" disabled={creatingPlan} onClick={setUp}>
              {creatingPlan ? 'Creating setup plan…' : 'Make a setup plan and open the first step'}
            </Button>}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ---------------- Avenues ----------------
function AvenuesTab({ projectId, canEdit }: { projectId: string; canEdit: boolean }) {
  const { result, isLoading } = useFoundationScores(projectId) as any;
  const items: any[] = (result?.categories ?? []).flatMap((c: any) => c.items);
  if (isLoading) return <Loading />;
  if (!items.length) return <p className="text-sm text-muted-foreground">No Foundation Audit items for this brand yet.</p>;
  const lanes = items.filter((i) => i.item_key.startsWith('lane_'));
  const setupItems = items.filter((i) => !i.item_key.startsWith('lane_'));
  const groups = [
    { title: 'On', rows: lanes.filter((i) => i.status === 'satisfied') },
    { title: 'Not on yet', rows: lanes.filter((i) => i.status === 'missing') },
    { title: 'Unknown', rows: lanes.filter((i) => i.status !== 'satisfied' && i.status !== 'missing') },
  ];
  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <section key={g.title}>
          <h3 className="text-sm font-semibold mb-2">{g.title} <span className="text-muted-foreground font-normal">({g.rows.length})</span></h3>
          {g.rows.length === 0 ? <p className="text-xs text-muted-foreground">None.</p> : (
            <div className="grid gap-3 sm:grid-cols-2">
              {g.rows.map((i) => <RevenueLaneCard key={i.item_key} item={i} projectId={projectId} canEdit={canEdit} />)}
            </div>
          )}
        </section>
      ))}
      <section>
        <h3 className="text-sm font-semibold mb-2">Setup</h3>
        <ul className="rounded-2xl border border-gold/40 divide-y divide-border bg-card">
          {setupItems.map((i) => (
            <li key={i.item_key} className="p-3 flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0">{i.label}</span>
              <span className="text-xs text-muted-foreground capitalize shrink-0">{String(i.status).replace(/_/g, ' ')}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}


// ---------------- Products ----------------
function ProductsTab({ projectId }: { projectId: string }) {
  const { data = [], isLoading, isError, refetch } = useProjectProducts(projectId);
  const jobs = useProjectJobs(projectId);
  const byProduct = jobByTarget((jobs.data ?? []).filter(j => j.status !== 'parked' && j.status !== 'finished'), 'channel_products');
  const [req, setReq] = useState<PipelineRequest | null>(null);
  if (isLoading) return <Loading />;
  if (isError) return <LoadError onRetry={() => refetch()} />;
  if (!data.length) return <p className="text-sm text-muted-foreground">No products linked to this brand.</p>;
  return (
    <>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((p: any) => (
        <div key={p.id} className="rounded-lg border-t-4 border-orange border-x border-b border-border bg-card p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-foreground">{p.name}</p>
            <Badge variant="secondary" className="text-[10px] capitalize shrink-0">{dash(p.status)}</Badge>
          </div>
          <p className="text-xs text-muted-foreground capitalize">
            {p.funnel_stage ? String(p.funnel_stage).replace(/_/g, ' ') : 'No stage'} · {p.price == null ? 'No price' : formatCurrency(Number(p.price))}
            {' · '}{p.monthly_sales == null ? 'No monthly sales figure' : `${Number(p.monthly_sales)} sales/month figure (not verified earnings)`}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {p.listings.length === 0 ? <span className="text-xs text-muted-foreground">No listings yet</span> :
              p.listings.map((l: any) => (
                <Badge key={l.id} variant="outline" className="text-[10px]">{l.outlet}: {l.status}</Badge>
              ))}
          </div>
          {byProduct.get(p.id) ? (
            <Button size="sm" variant="outline" asChild>
              <Link to={pipelineHref(projectId, byProduct.get(p.id)!)}>Open the production plan</Link>
            </Button>
          ) : (
            <Button size="sm" onClick={() => setReq({
              projectId, kind: 'product', title: p.name, targetType: 'channel_products', targetId: p.id,
              productType: productTypeForName(p.name ?? ''),
              destinations: [...new Set(p.listings.map((l: any) => outletToDestination(l.outlet)).filter(Boolean))] as string[],
            })}>Make a plan to create this</Button>
          )}
          <ProductRunStart projectId={projectId} productId={p.id} title={p.name} />
        </div>
      ))}
    </div>
    <CreatePipelineDialog request={req} onClose={() => setReq(null)} onCreated={() => jobs.refetch()} />
    </>
  );
}

// ---------------- Content ----------------
type ContentView = 'ideas' | 'scheduled' | 'production' | 'published';
const CONTENT_VIEWS: { key: ContentView; label: string; hint: string; detail: string; empty: string }[] = [
  { key: 'ideas', label: 'Ideas', hint: 'Not started yet',
    detail: 'Every idea saved for this brand that has not been started. Scored ideas come first, highest score at the top. Open one to start making it.',
    empty: 'No ideas saved for this brand yet. Tap Add an idea, or build one from Audience research.' },
  { key: 'scheduled', label: 'Scheduled', hint: 'Coming up',
    detail: 'The next 7 days for this brand, plus every piece that has a recorded schedule on a platform.',
    empty: 'No piece has a recorded schedule yet. The calendar above shows what is planned for each day.' },
  { key: 'production', label: 'In production', hint: 'Being made now',
    detail: 'Pieces that have been started and are not scheduled or published yet: script, design, recording, editing or waiting on approval.',
    empty: 'Nothing is being made right now. Open an idea to start one.' },
  { key: 'published', label: 'Published', hint: 'Already live',
    detail: 'Pieces that are live, with their recorded links.',
    empty: 'No published pieces recorded yet.' },
];
function contentViewOf(it: BoardItem): ContentView {
  if (it.stage === 'published' || it.placements.some((p) => p.status === 'published')) return 'published';
  if (it.stage === 'scheduled') return 'scheduled';
  if (it.stage === 'idea') return 'ideas';
  return 'production';
}

function ContentTab({ projectId }: { projectId: string }) {
  const { data = [], isLoading, isError, refetch } = useProductionBoardItems([projectId]);
  const qc = useQueryClient();
  const [selectedWork, setSelectedWork] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftFormat, setDraftFormat] = useState('short');
  const [creatingBusy, setCreatingBusy] = useState(false);
  const [view, setView] = useState<ContentView>('ideas');

  const createPost = async () => {
    if (!draftTitle.trim() || creatingBusy) return;
    setCreatingBusy(true);
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw authError ?? new Error('Sign in to create a post.');
      const { data: post, error } = await (supabase as any).from('content_items')
        .insert({
          project_id: projectId, title: draftTitle.trim(), format: draftFormat,
          stage: 'idea', purpose_type: 'teach', brief: {}, created_by: user.id,
        })
        .select('id').maybeSingle();
      if (error || !post?.id) throw error ?? new Error('The post was not saved.');
      setCreating(false);
      setDraftTitle('');
      await qc.invalidateQueries({ queryKey: ['production-board-items'] });
      setSelectedWork(post.id);
      toast.success('Idea saved. Open its script, caption and files.');
    } catch (error: any) {
      toast.error(error?.message ?? 'Could not create the post.');
    } finally { setCreatingBusy(false); }
  };

  if (isLoading) return <Loading />;
  if (isError) return <LoadError onRetry={() => refetch()} />;
  const groups: Record<ContentView, BoardItem[]> = { ideas: [], scheduled: [], production: [], published: [] };
  data.forEach((it) => groups[contentViewOf(it)].push(it));
  const needsYou = (it: BoardItem) => isApprovalReady(it);
  const score = (it: BoardItem) => (it.idea_score == null ? -1 : Number(it.idea_score));
  groups.ideas.sort((x, y) => score(y) - score(x));
  (Object.keys(groups) as ContentView[]).forEach((k) => {
    groups[k] = [...groups[k].filter(needsYou), ...groups[k].filter((it) => !needsYou(it))];
  });
  const shown = groups[view];
  const active = CONTENT_VIEWS.find((v) => v.key === view)!;
  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Content by stage" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CONTENT_VIEWS.map((v) => {
          const waiting = groups[v.key].filter(needsYou).length;
          return (
            <button
              key={v.key}
              role="tab"
              type="button"
              aria-selected={view === v.key}
              onClick={() => setView(v.key)}
              className={cn(
                'rounded-xl border p-3 text-left transition-colors',
                view === v.key ? 'border-primary bg-primary/10' : 'border-border bg-card hover:bg-muted/40',
              )}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className={cn('text-sm font-semibold', view === v.key ? 'text-primary' : 'text-foreground')}>{v.label}</span>
                <span className="text-xl font-bold tabular-nums text-foreground">{groups[v.key].length}</span>
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{v.hint}</span>
              {waiting > 0 && <span className="mt-1 inline-block rounded-full bg-gold/20 px-2 py-0.5 text-[11px] font-semibold text-foreground">{waiting} need you</span>}
            </button>
          );
        })}
      </div>

      <Button asChild className="min-h-12 w-full text-base sm:w-auto">
        <Link to={`/content-studio?brand=${projectId}`}><Clapperboard className="mr-2 h-5 w-5"/>Create content for this brand</Link>
      </Button>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">{active.detail}</p>
        <Button size="sm" className="min-h-10" onClick={() => setCreating(value => !value)}>
          <Plus className="h-4 w-4 mr-1"/>{view === 'ideas' ? 'Add an idea' : 'Create a post'}
        </Button>
      </div>
      {creating && <Card className="p-4 space-y-3">
        <label className="block space-y-1">
          <span className="text-sm font-medium">Title</span>
          <Input value={draftTitle} onChange={e => setDraftTitle(e.target.value)}
            placeholder="e.g. Three questions buyers ask before booking"/>
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Format</span>
          <select className="w-full rounded-md border bg-background px-3 py-2"
            value={draftFormat} onChange={e => setDraftFormat(e.target.value)}>
            <option value="short">Short video or Reel</option>
            <option value="long_form">Long-form video</option>
            <option value="community">Text-only social post</option>
            <option value="post">Graphic social post</option>
            <option value="article">Article or blog post</option>
            <option value="email">Email</option>
          </select>
        </label>
        <p className="text-xs text-muted-foreground">Saved under Ideas for this brand; nothing is scheduled or published.</p>
        <div className="flex flex-wrap gap-2">
          <Button disabled={creatingBusy || !draftTitle.trim()} onClick={createPost}>
            {creatingBusy ? 'Saving…' : 'Save and open editor'}
          </Button>
          <Button variant="ghost" disabled={creatingBusy} onClick={() => setCreating(false)}>Cancel</Button>
        </div>
      </Card>}

      {view === 'scheduled' && <>
        <NextSevenDaysCalendar projectIds={[projectId]} singleBrand />
        <BrandSlotSettingsCard projectId={projectId} />
      </>}

      {shown.length === 0 ? <p className="text-sm text-muted-foreground">{active.empty}</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {shown.map(it => (
            <div key={it.id} className="space-y-1">
              <div className="flex min-h-5 flex-wrap gap-1.5">
                {needsYou(it) && <Badge className="bg-gold text-foreground hover:bg-gold">Needs you: ready to approve</Badge>}
                {view === 'ideas' && <Badge variant="outline">{it.idea_score == null ? 'Not scored yet' : `Idea score ${it.idea_score}`}</Badge>}
              </div>
              <ProductionItemCard
                item={it}
                brandName="This brand"
                onOpen={item => setSelectedWork(item.id)}
              />
            </div>
          ))}
        </div>
      )}
      <ContentWorkflowDialog projectId={projectId} itemId={selectedWork} onClose={() => setSelectedWork(null)} />
    </div>
  );
}

// ---------------- Intel ----------------
function IntelTab({ projectId }: { projectId: string }) {
  const { data, isLoading, isError, refetch } = useBrandIntel(projectId);
  const jobs = useProjectJobs(projectId);
  const byContent = jobByTarget((jobs.data ?? []).filter(job => job.status !== 'parked' && job.status !== 'finished'), 'content_items');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [req, setReq] = useState<PipelineRequest | null>(null);
  const navigate = useNavigate();
  const [busyPain, setBusyPain] = useState<string | null>(null);
  const makeAnswerPost = async (pain: { id: string; pain_text: string }) => {
    if (busyPain) return;
    setBusyPain(pain.id);
    try {
      const draft = await contentItemFromPain(projectId, pain.pain_text, pain.id);
      const { jobId } = await composePipeline({
        new_content: draft.newContent
          ? { title: draft.newContent.title, summary: draft.newContent.summary } : undefined,
        project_id: projectId, kind: 'content', title: draft.title,
        target_type: 'content_items', target_key: draft.targetKey ?? null,
        product_type: 'social_piece', level: 1,
        goal_text: 'Answer a real audience question with useful content and measure the response',
        destinations: [], monetization: [], promotion: [],
      });
      await jobs.refetch();
      toast.success('Post plan created. Opening its steps.');
      navigate(pipelineHref(projectId, jobId));
    } catch (error: any) { toast.error(error?.message ?? 'Could not start the post plan.'); }
    finally { setBusyPain(null); }
  };
  if (isLoading) return <Loading />;
  if (isError || !data) return <LoadError onRetry={() => refetch()} />;
  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-lg font-semibold mb-1">Your audience profile</h3>
        <p className="text-sm text-muted-foreground mb-2">Who you serve, what they care about, and the context for your content and offers.</p>
        {data.niche.length === 0 ? <p className="text-sm text-muted-foreground">No niche profile yet.</p> :
          data.niche.map((n) => {
            const full = expanded[n.id];
            const text: string = n.summary ?? '';
            return (
              <article key={n.id} className="rounded-xl bg-muted/40 p-4">
                <p className="font-semibold">{n.title}</p>
                <p className="mt-2 text-sm whitespace-pre-wrap text-foreground">{full || text.length <= 400 ? text : `${text.slice(0, 400)}…`}</p>
                {text.length > 400 && (
                  <button className="mt-2 text-sm text-primary underline" onClick={() => setExpanded({ ...expanded, [n.id]: !full })}>
                    {full ? 'Show less' : 'Show full profile'}
                  </button>
                )}
              </article>
            );
          })}
      </section>
      <section>
        <h3 className="text-lg font-semibold mb-1">What your audience asks</h3>
        <p className="text-sm text-muted-foreground mb-2">Common questions and problems. Choose one to create a post that genuinely helps.</p>
        {data.pains.length === 0 ? <p className="text-sm text-muted-foreground">No pains recorded yet.</p> : (
          <ol className="space-y-2">
            {data.pains.map((p, i) => (
              <li key={p.id} className="flex flex-wrap items-start gap-3 rounded-md border border-dashed border-border p-3">
                <span className="text-2xl font-bold text-muted-foreground w-6 shrink-0">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-foreground">{p.pain_text}</p>
                  <p className="text-xs text-muted-foreground">
                    Score {dash(p.pain_score)} · {dash(p.source_count)} sources{p.product_flag ? ' · ' : ''}
                    {p.product_flag && <span className="font-semibold text-foreground">Product</span>}
                  </p>
                </div>
                <Button size="sm" variant="outline" disabled={!!busyPain} onClick={() => makeAnswerPost(p)}>
                  {busyPain === p.id ? 'Creating post plan…' : 'Make a post that answers this'}
                </Button><PainUsageBadge projectId={projectId} painId={p.id} />
              </li>
            ))}
          </ol>
        )}
      </section>
      <section>
        <h3 className="text-lg font-semibold mb-1">Content ideas</h3>
        <p className="text-sm text-muted-foreground mb-2">Scored ideas for useful posts and videos. Open their production plan to get started.</p>
        {data.briefs.length === 0 ? <p className="text-sm text-muted-foreground">No scored ideas yet.</p> : (
          <ul className="space-y-2">
            {data.briefs.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-card p-3">
                <span className="text-3xl font-bold tabular-nums w-12 shrink-0">{b.idea_score}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-foreground">{b.title}</p>
                  <p className="text-xs text-muted-foreground capitalize">{dash(b.format)} · {dash(b.purpose_type)}</p>
                </div>
                {byContent.get(b.id) ? (
                  <Button size="sm" variant="outline" asChild><Link to={pipelineHref(projectId, byContent.get(b.id)!)}>Open production plan</Link></Button>
                ) : (
                  <Button size="sm" onClick={() => setReq({
                    projectId, kind: 'content', title: b.title, targetType: 'content_items', targetId: b.id,
                    productType: productTypeForFormat(b.format),
                  })}>Build a content plan</Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <CreatePipelineDialog request={req} onClose={() => setReq(null)} onCreated={() => jobs.refetch()} />
      <section>
        <h3 className="text-lg font-semibold mb-1">Formats that work in this niche</h3>
        <p className="text-sm text-muted-foreground mb-2">Creative formats, angles and audience interests to use when developing content.</p>
        {data.dims.length === 0 ? <p className="text-sm text-muted-foreground">No dimensions filed yet.</p> : (
          <ul className="flex flex-wrap gap-2">
            {data.dims.map((d) => {
              const shelf = dimensionShelf(d.title);
              return (
                <li key={d.id} className="rounded-full border border-border px-3 py-1 text-xs">
                  {shelf && <span className="font-semibold mr-1">{shelf}</span>}
                  {d.title.replace(/^.*?:\s*/, '')}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

// ---------------- Assets ----------------
function AssetPreview({ path, mime, name }: { path: string; mime: string | null; name: string }) {
  const isImage = (mime ?? '').startsWith('image/');
  const { data: url } = useQuery({ queryKey: ['brand-asset-url', path], enabled: isImage, staleTime: 50 * 60_000, queryFn: () => getSignedUrl(path) });
  if (!isImage) return <div className="aspect-square rounded bg-muted flex items-center justify-center text-[10px] text-muted-foreground uppercase">{(mime ?? 'file').split('/').pop()}</div>;
  return url ? <img src={url} alt={name} className="aspect-square w-full rounded object-cover" loading="lazy" /> : <div className="aspect-square rounded bg-muted" />;
}

function DocRow({ d }: { d: KnowledgeRow }) {
  const [open, setOpen] = useState(false);
  const current = useQuery({
    queryKey: ['brand-workspace', 'document-reader', d.id],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('knowledge_base')
        .select('id,title,version,summary,full_text,external_url,attachment_url,updated_at')
        .eq('id', d.id).maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('This document is no longer available to your account.');
      return data as {
        id: string; title: string; version: string | null; summary: string | null;
        full_text: string | null; external_url: string | null;
        attachment_url: string | null; updated_at: string | null;
      };
    },
  });
  const src = current.data?.attachment_url || current.data?.external_url;
  const original = src && /^https?:\/\//i.test(src) ? src : null;
  return (
    <li className="py-2 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-foreground">{d.title}{d.version ? ' · v' + d.version : ''}</p>
        <p className="text-xs text-muted-foreground">Review by {dash(d.expiry_date)}{d.status === 'draft' ? ' · planned' : ''}</p>
      </div>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>Read document</Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto w-full sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>{current.data?.title ?? d.title}</SheetTitle>
            <SheetDescription>Current HQ document text and its original reference, if available.</SheetDescription>
          </SheetHeader>
          {current.isLoading ? <div className="pt-5"><Loading /></div> :
            current.isError ? <div className="pt-5"><LoadError onRetry={() => current.refetch()} /></div> :
            <div className="pt-5 space-y-3">
              {current.data?.summary && <p className="text-sm text-muted-foreground">{current.data.summary}</p>}
              {current.data?.full_text ? (
                <div className="whitespace-pre-wrap text-sm leading-relaxed rounded-lg border p-4">{current.data.full_text}</div>
              ) : <p className="text-sm text-muted-foreground">There is no readable text stored for this document yet.</p>}
              {original && <Button asChild variant="outline" size="sm">
                <a href={original} target="_blank" rel="noreferrer">Open original source</a>
              </Button>}
            </div>}
        </SheetContent>
      </Sheet>
    </li>
  );
}

function AssetsTab({ projectId }: { projectId: string }) {
  const kit = useBrandKitAssetsView(projectId);
  const docs = useProjectDocuments(projectId);
  const [showHistory, setShowHistory] = useState(false);
  const ownShelf = splitShelf(docs.data?.own ?? []);
  if (kit.isLoading || docs.isLoading) return <Loading />;
  if (kit.isError || docs.isError) return <LoadError onRetry={() => { kit.refetch(); docs.refetch(); }} />;
  const links = (kit.data?.links ?? []) as any[];
  const byCat = new Map<string, any[]>();
  links.forEach((l) => { const k = l.category || 'Other'; byCat.set(k, [...(byCat.get(k) ?? []), l]); });
  return (
    <div className="space-y-6">
      <BrandDriveFiles projectId={projectId} />
      <section>
        <h3 className="text-lg font-semibold mb-2">Files</h3>
        {!kit.data?.kit ? <p className="text-sm text-muted-foreground">No brand kit yet. <BrandKitLink projectId={projectId} /></p> :
          kit.data.assets.length === 0 ? <p className="text-sm text-muted-foreground">No files in the brand kit yet.</p> : (
            <ul className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {kit.data.assets.map((a: any) => (
                <li key={a.id} className="space-y-1">
                  <AssetPreview path={a.storage_path} mime={a.mime_type} name={a.file_name} />
                  <p className="text-[11px] truncate" title={a.file_name}>{a.file_name}</p>
                </li>
              ))}
            </ul>
          )}
      </section>
      <section>
        <h3 className="text-lg font-semibold mb-2">Links</h3>
        {links.length === 0 ? <p className="text-sm text-muted-foreground">No links saved.</p> : (
          <div className="grid gap-3 sm:grid-cols-2">
            {[...byCat.entries()].map(([cat, rows]) => (
              <div key={cat} className="rounded-lg bg-muted/40 p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">{cat}</p>
                <ul className="space-y-1">
                  {rows.map((l) => <li key={l.id}><DriveLink href={l.url} projectId={projectId} className="text-sm text-primary break-all">{l.label || l.url}</DriveLink></li>)}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
      <section>
        <h3 className="text-lg font-semibold mb-2">Documents</h3>
        {ownShelf.current.length === 0 ? <p className="text-sm text-muted-foreground">No current brand documents yet.</p> :
          <ul className="divide-y divide-border">{ownShelf.current.map((d) => <li key={d.id} className="list-none"><p className="text-[11px] uppercase tracking-wide text-muted-foreground pt-2">{SHELF_LABELS[d.subcategory ?? ''] ?? 'Document'}</p><ul><DocRow d={d} /></ul></li>)}</ul>}
        {ownShelf.history.length > 0 && (
          <div className="mt-3">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowHistory((v) => !v)}>
              {showHistory ? 'Hide older versions' : `Show older versions (${ownShelf.history.length})`}
            </Button>
            {showHistory && (
              <ul className="divide-y divide-border opacity-75">{ownShelf.history.map((d) => (
                <li key={d.id} className="list-none"><p className="text-[11px] uppercase tracking-wide text-muted-foreground pt-2">History · {SHELF_LABELS[d.subcategory ?? ''] ?? 'Document'}{d.version ? ` · ${d.version}` : ''} · {d.status}</p><ul><DocRow d={d} /></ul></li>
              ))}</ul>
            )}
          </div>
        )}
      </section>
      <section>
        <h3 className="text-lg font-semibold mb-2">Shared plans</h3>
        {(docs.data?.shared ?? []).filter(isCurrentDoc).length === 0 ? <p className="text-sm text-muted-foreground">No shared plans.</p> :
          <ul className="divide-y divide-border">{docs.data!.shared.filter(isCurrentDoc).map((d) => <DocRow key={d.id} d={d} />)}</ul>}
      </section>
    </div>
  );
}
