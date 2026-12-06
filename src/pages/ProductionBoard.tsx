import { useApp } from "@/context/AppContext";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ArrowRight, Film, Upload } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  useBrandProjects, useProductionBoardItems, useAdvanceStage,
  CONTENT_MODE_LABELS, PLACEMENT_CHANNELS, PURPOSE_TYPES, canApprove, useApproveItem,
  type BoardItem,
} from "@/hooks/useContentProduction";
import {
  FORMAT_LABELS, STAGE_LABELS, nextStageForFormat, type ContentStage,
} from "@/components/content/contentStages";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ImportPackageDialog } from "@/components/content/ImportPackageDialog";
import { ProductionItemCard } from "@/components/content/ProductionItemCard";
import { ContentWorkflowDialog } from "@/components/content/ContentWorkflowDialog";
import { CollectionToolbar } from "@/components/shared/CollectionToolbar";
import { sortCollection } from "@/lib/collectionSort";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { DailyPostsSection } from "@/components/daily-posts/DailyPostsSection";
import { useDailyPosts } from '@/hooks/useDailyPosts';
import { mixPurpose } from '@/lib/dailyPosts';
import { NextSevenDaysCalendar } from '@/components/content/NextSevenDaysCalendar';
import { useHoldAgentLongVideos } from '@/hooks/useContentSlots';

// "parked" is a database stage outside ContentStage; it gets its own tab so the
// header total and the tab counts always add up.
const TABS: { key: string; label: string; stages: string[] }[] = [
  { key: "research", label: "Research", stages: ["idea"] },
  { key: "writing", label: "Writing", stages: ["script"] },
  { key: "images", label: "Images", stages: ["design", "thumbnail"] },
  { key: "video", label: "Video", stages: ["record", "edit"] },
  { key: "scheduling", label: "Scheduling", stages: ["scheduled"] },
  { key: "published", label: "Published", stages: ["published"] },
  { key: "parked", label: "Parked", stages: ["parked"] },
];

export default function ProductionBoard() {
  const { isAdmin } = useAuth();
  const { enabled: holdLongVideos, toggle: toggleHoldLongVideos } = useHoldAgentLongVideos();
  const { data: projects = [], isLoading: loadingProjects } = useBrandProjects();
  const projectIds = useMemo(() => projects.map((p) => p.id), [projects]);
  const { data: items = [], isLoading, refetch } = useProductionBoardItems(projectIds);
  const { data: postPackages = [] } = useDailyPosts(projectIds);
  const { selectedBar, accessibleBars, setSelectedBar, clearSelectedBar } = useApp();
  const brand = selectedBar?.id ?? 'all';
  const setBrand = (id: string) => { if(id === 'all') clearSelectedBar(); else { const b = accessibleBars.find(b=>b.id===id); if(b) setSelectedBar(b); } };
  const [mode, setMode] = useState("all");
  const [channel, setChannel] = useState("all");
  const [importOpen, setImportOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('due');
  const [attention, setAttention] = useState('all');
  const [selectedWork, setSelectedWork] = useState<{ projectId: string; id: string } | null>(null);
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    const item = items.find(i => i.id === params.get('item'));
    if (item) setSelectedWork({ projectId: item.project_id, id: item.id });
  }, [items, params]);

  const nameById = useMemo(
    () => new Map(projects.map((p) => [p.id, p.name])), [projects],
  );
  const modeById = useMemo(
    () => new Map(projects.map((p) => [p.id, p.content_mode])), [projects],
  );

  if (!isAdmin) {
    return (
      <div className="p-4 md:p-6">
        <Card className="bg-card text-card-foreground border-border">
          <CardContent className="p-6 text-sm text-muted-foreground">
            The Production Board is available to admins only.
          </CardContent>
        </Card>
      </div>
    );
  }

  const filtered = sortCollection(items.filter((it) => {
    if (!projectIds.includes(it.project_id)) return false;
    if (brand !== "all" && it.project_id !== brand) return false;
    if (mode !== "all" && modeById.get(it.project_id) !== mode) return false;
    if (channel !== "all" && !it.placements.some((p) => p.channel === channel)) return false;
    if (query && !`${it.title} ${nameById.get(it.project_id) ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())) return false;
    if (attention === 'approval' && (it.approved_at || !canApprove(it))) return false;
    if (attention === 'quality' && !(it.quality_fails?.length)) return false;
    return true;
  }), sort);

  const selectedProject = brand !== "all" ? projects.find((p) => p.id === brand) : undefined;
  const cutoff = Date.now() - 28 * 86400000;
  const recent = selectedProject
    ? [...items.filter((it) => it.project_id === brand && new Date(it.created_at).getTime() >= cutoff),
       ...postPackages.filter(p => !p.board_piece && p.project_id === brand && !!p.purpose && new Date(p.created_at ?? '').getTime() >= cutoff).map(p => ({ purpose_type: 'daily_post', brief: { daily_post: { purpose: p.purpose } } }))]
    : [];
  const mixCounts = PURPOSE_TYPES.map((pt) => ({
    pt, n: recent.filter((it) => mixPurpose(it) === pt).length,
  }));
  const untyped = recent.filter((it) => !it.purpose_type).length;
  const mixFlags: string[] = [];
  mixCounts.forEach(({ pt, n }) => {
    if (recent.length > 0 && n / recent.length > 0.5) mixFlags.push(`More than half of the last four weeks' pieces are "${pt}".`);
  });
  const offers = mixCounts.find((m) => m.pt === "offer")?.n ?? 0;
  if (recent.length > 0 && offers / recent.length > 0.2) mixFlags.push("Offers are more than one in five pieces.");

  const recordedPublishedCount = filtered.filter(it =>
    it.placements.some(p => p.status === 'published' && !!p.live_url)
  ).length;

  return (
    <div className="p-4 md:p-6 space-y-4 pb-24">
      <header className="flex flex-wrap items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Film className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-[12rem]">
          <h1 className="text-2xl font-bold">Production Board</h1>
          <p className="text-sm text-muted-foreground">
            {selectedBar?.bar_name ?? 'All brands'} · find the next piece to finish, review, or schedule.
          </p>
        </div>
        <Button variant="outline" onClick={() => setImportOpen(true)}>
          <Upload className="h-4 w-4 mr-1" /> Import package
        </Button>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-muted/30 px-3 py-2 text-xs">
        <div className="space-y-0.5">
          <Label htmlFor="hold-agent-long-videos" className="text-xs font-medium text-foreground cursor-pointer">
            Hold agent-made long videos for my review
          </Label>
          <p className="text-muted-foreground">
            {holdLongVideos
              ? 'Finished agent-made long videos wait here for your Approve before scheduling.'
              : 'Hold lifted: December 3 rule applies (review score 85+ with no named problem publishes on its own).'}
          </p>
        </div>
        <Switch
          id="hold-agent-long-videos"
          checked={holdLongVideos}
          disabled={toggleHoldLongVideos.isPending}
          onCheckedChange={(v) => toggleHoldLongVideos.mutate(v)}
        />
      </div>

      <CollectionToolbar query={query} onQuery={setQuery} placeholder="Find a title or brand…" sort={sort} onSort={setSort}
        count={filtered.length} total={items.length} options={[
          {value:'due',label:'Due date · earliest first'}, {value:'oldest',label:'Oldest first'},
          {value:'newest',label:'Newest first'}, {value:'quality',label:'Quality · highest first'}, {value:'name',label:'Title · A to Z'},
        ]} />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="space-y-1.5"><Label htmlFor="production-brand">Brand</Label>
        <Select value={brand} onValueChange={setBrand}>
          <SelectTrigger id="production-brand"><SelectValue placeholder="Brand" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All brands</SelectItem>
            {accessibleBars.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.bar_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        </div><div className="space-y-1.5"><Label htmlFor="production-mode">Content mode</Label>
        <Select value={mode} onValueChange={setMode}>
          <SelectTrigger id="production-mode"><SelectValue placeholder="Content mode" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any content mode</SelectItem>
            {Object.entries(CONTENT_MODE_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        </div><div className="space-y-1.5"><Label htmlFor="production-channel">Channel</Label>
        <Select value={channel} onValueChange={setChannel}>
          <SelectTrigger id="production-channel"><SelectValue placeholder="Channel" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any channel</SelectItem>
            {PLACEMENT_CHANNELS.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        </div><div className="space-y-1.5"><Label htmlFor="production-attention">Focus</Label>
          <Select value={attention} onValueChange={setAttention}>
            <SelectTrigger id="production-attention"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All work</SelectItem>
              <SelectItem value="approval">Ready for approval</SelectItem>
              <SelectItem value="quality">Needs quality fixes</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      {(query || brand !== 'all' || mode !== 'all' || channel !== 'all' || attention !== 'all') &&
        <Button variant="ghost" size="sm" onClick={() => { setQuery(''); setBrand('all'); setMode('all'); setChannel('all'); setAttention('all'); }}>Clear filters</Button>}

      {selectedProject && (
        <Card className="bg-card text-card-foreground border-border">
          <CardContent className="p-4 space-y-3">
            <div className="text-sm font-medium">
              Four-week mix — {selectedProject.name}{" "}
              <span className="text-muted-foreground font-normal">({recent.length} pieces in the last 28 days)</span>
            </div>
            {recent.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pieces were created for this brand in the last 28 days.</p>
            ) : (
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted" aria-label="Purpose mix">
                {mixCounts.filter((m) => m.n > 0).map((m, i) => (
                  <div key={m.pt} title={`${m.pt}: ${m.n}`}
                    className="h-full"
                    style={{ width: `${(m.n / recent.length) * 100}%`, background: `hsl(var(--primary) / ${1 - i * 0.14})` }} />
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs">
              {mixCounts.map(({ pt, n }) => {
                const target = selectedProject.mix_targets?.[pt];
                return (
                  <div key={pt} className="flex justify-between gap-2">
                    <span className="capitalize">{pt}</span>
                    <span className="text-muted-foreground">
                      {recent.length ? Math.round((n / recent.length) * 100) : 0}%
                      {" · target "}{target != null ? `${target}%` : "—"}
                    </span>
                  </div>
                );
              })}
              {untyped > 0 && (
                <div className="flex justify-between gap-2 text-muted-foreground">
                  <span>No purpose set</span><span>{untyped}</span>
                </div>
              )}
            </div>
            {mixFlags.length > 0 && (
              <ul className="text-sm text-destructive space-y-0.5">
                {mixFlags.map((f) => <li key={f}>{f}</li>)}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {loadingProjects || isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : projects.length === 0 ? (
        <Card className="bg-card text-card-foreground border-border">
          <CardContent className="p-6 text-sm text-muted-foreground">
            No internal brand projects are switched on yet. Turn a brand project on from its project
            page, then come back here.
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="research">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="daily_posts">Daily posts</TabsTrigger>
            <TabsTrigger value="next_7_days">Next 7 days</TabsTrigger>
            {TABS.map((t) => (
              <TabsTrigger key={t.key} value={t.key}>
                {t.label}{" "}
                <span className="ml-1 text-muted-foreground">
                  {filtered.filter((it) => t.stages.includes(it.stage as string)).length}
                </span>
              </TabsTrigger>
            ))}
            <span className="ml-2 self-center text-xs text-muted-foreground">
              Live links recorded: {recordedPublishedCount}
            </span>
          </TabsList>

          <TabsContent value="daily_posts" className="mt-4">
            <DailyPostsSection projectIds={brand === "all" ? projectIds : [brand]} singleBrand={brand !== "all"} />
          </TabsContent>

          <TabsContent value="next_7_days" className="mt-4">
            <NextSevenDaysCalendar projectIds={brand === "all" ? projectIds : [brand]} singleBrand={brand !== "all"} />
          </TabsContent>

          {TABS.map((t) => {
            const rows = filtered.filter((it) => t.stages.includes(it.stage as string));
            return (
              <TabsContent key={t.key} value={t.key} className="mt-4">
                {rows.length === 0 ? (
                  <Card className="bg-card text-card-foreground border-border">
                    <CardContent className="p-6 text-sm text-muted-foreground">
                      Nothing is at the {t.label.toLowerCase()} step. Add a content item on the
                      Content page, or import a finished package with the button above.
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4">
                    {rows.map((it) => (
                      <ProductionItemCard
                        key={it.id}
                        item={it}
                        brandName={nameById.get(it.project_id) ?? "Brand"}
                        onOpen={item => setSelectedWork({ projectId: item.project_id, id: item.id })}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      )}

      <ContentWorkflowDialog projectId={selectedWork?.projectId ?? ''} itemId={selectedWork?.id ?? null} onClose={() => { setSelectedWork(null); if (params.has('item')) { const next = new URLSearchParams(params); next.delete('item'); setParams(next, { replace: true }); } }} />
      <ImportPackageDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        projects={projects}
        onDone={() => refetch()}
      />
    </div>
  );
}
