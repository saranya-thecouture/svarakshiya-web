import {
  ArrowLeft,
  ChevronDown,
  Hash,
  Lock,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { BRAND_NAME } from '@/config/brand';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { isLovableMode } from '@/config/env';
import type { Channel } from '@/data/community';
import { useChannelGroups, useCommunityMeta, useCommunityPosts } from '@/hooks/useCommunity';
import { ContinueStrip } from './FeedWidgets';
import { PostCard } from './PostCard';
import { PostComposer } from './PostComposer';

function toggle(list: string[], v: string, on: boolean) {
  return on ? [...list, v] : list.filter((x) => x !== v);
}

function TagMultiSelect({
  options,
  selected,
  onChange,
}: {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const allSelected = options.length > 0 && options.every((t) => selected.includes(t));
  const someSelected = selected.length > 0 && !allSelected;
  const visible = selected.slice(0, 2);
  const overflow = selected.length - visible.length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <div
          role="button"
          tabIndex={0}
          className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs transition hover:border-brand/50"
        >
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
            <Tag className="size-3.5 shrink-0 text-brand" />
            {visible.length === 0 ? (
              <span className="text-muted-foreground">Select topic tags...</span>
            ) : (
              <>
                {visible.map((t) => (
                  <span
                    key={t}
                    className="inline-flex max-w-[140px] items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-xs font-medium"
                  >
                    <span className="truncate">{t}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${t}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange(selected.filter((x) => x !== t));
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {overflow > 0 && (
                  <span className="shrink-0 rounded-md bg-tint px-2 py-0.5 text-[11px] font-bold text-brand">
                    +{overflow} ...
                  </span>
                )}
              </>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
            {selected.length > 0 && (
              <button
                type="button"
                aria-label="Clear tags"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange([]);
                }}
                className="rounded p-0.5 hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
            <ChevronDown className="size-4" />
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] overflow-hidden p-0"
      >
        <div className="max-h-56 overflow-y-auto">
          {options.length > 0 && (
            <label className="flex cursor-pointer items-center gap-2.5 border-b border-border bg-tint/40 px-3 py-2 text-xs font-bold uppercase tracking-wider text-brand">
              <Checkbox
                checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                onCheckedChange={() => onChange(allSelected ? [] : options)}
                className="rounded-[4px]"
              />
              <span>Select All ({options.length})</span>
            </label>
          )}
          <div className="space-y-0.5 p-1.5">
            {options.length === 0 ? (
              <p className="px-2 py-2 text-xs text-muted-foreground">No topic tags yet.</p>
            ) : (
              options.map((t) => (
                <label
                  key={t}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-xs hover:bg-surface-2"
                >
                  <Checkbox
                    checked={selected.includes(t)}
                    onCheckedChange={(c) => onChange(toggle(selected, t, !!c))}
                    className="rounded-[4px]"
                  />
                  <span className="truncate font-medium">{t}</span>
                </label>
              ))
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function Feed({ channel, onBack }: { channel: Channel | null; onBack: () => void }) {
  const { data: channelGroups } = useChannelGroups();
  const { data: POSTS } = useCommunityPosts();
  const { tiers: mockTiers, topicTags: mockTags } = useCommunityMeta();
  const [tiers, setTiers] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [draftTiers, setDraftTiers] = useState<string[]>([]);
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);
  const count = tiers.length + tags.length;

  const TIERS = useMemo(
    () =>
      isLovableMode ? mockTiers : Array.from(new Set(POSTS.map((p) => p.tier).filter(Boolean))),
    [POSTS, mockTiers],
  );
  const TOPIC_TAGS = useMemo(
    () =>
      isLovableMode ? mockTags : Array.from(new Set(POSTS.flatMap((p) => p.tags).filter(Boolean))),
    [POSTS, mockTags],
  );

  const canCreateAnywhere = channelGroups.some((g) =>
    g.channels.some((c) => !c.locked && c.canPost !== false),
  );

  const posts = POSTS.filter((p) => {
    if (channel && !(p.channelIds?.includes(channel.id) ?? p.channelId === channel.id)) {
      return false;
    }
    if (tiers.length && !tiers.includes(p.tier)) return false;
    if (tags.length && !p.tags.some((t) => tags.includes(t))) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-[1140px] px-5 py-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="min-w-0 space-y-4">
          {channel ? (
            <section className="rounded-xl border border-border bg-card p-5">
              <button
                type="button"
                onClick={onBack}
                className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
              >
                <ArrowLeft className="size-4" /> Back to All Feed
              </button>
              <h1 className="flex items-center gap-2 text-xl font-bold">
                <Hash className="size-5 text-brand" />
                {channel.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{channel.description}</p>
            </section>
          ) : (
            <section className="rounded-xl border border-border bg-card p-6 drafting-grid">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-tint px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
                <Sparkles className="size-3.5" /> Svarakshiya Community
              </span>
              <h1 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">
                Welcome to {BRAND_NAME}
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
                Ask pattern drafting &amp; fit questions, share your stitched garments, and connect
                with Saranya and fellow designers across your unlocked channels.
              </p>
            </section>
          )}

          <div className="lg:hidden">
            <ContinueStrip />
          </div>

          {channel && channel.canPost === false ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-border bg-card px-4 py-3 text-sm text-muted-foreground">
              <Lock className="size-4 shrink-0 text-brand" />
              <span>
                Only mentors/admins can create new posts in <strong>#{channel.name}</strong>.
              </span>
            </div>
          ) : (
            (channel || canCreateAnywhere) && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
                <button
                  type="button"
                  onClick={() => setComposerOpen(true)}
                  className="flex-1 text-left text-sm text-muted-foreground hover:text-foreground"
                >
                  {channel
                    ? `Create a post in #${channel.name}...`
                    : 'Create a post in Svarakshiya Community...'}
                </button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setComposerOpen(true)}
                  className="shrink-0 gap-1.5"
                >
                  <Plus className="size-4" /> Create
                </Button>
              </div>
            )
          )}

          <Dialog open={composerOpen} onOpenChange={setComposerOpen}>
            <DialogContent className="w-[94vw] max-w-2xl rounded-xl p-5">
              <DialogHeader>
                <DialogTitle>
                  {channel ? `Create Post in #${channel.name}` : 'Create Post'}
                </DialogTitle>
              </DialogHeader>
              <PostComposer
                groups={channelGroups}
                activeChannel={channel}
                onSuccess={() => setComposerOpen(false)}
              />
            </DialogContent>
          </Dialog>

          <div className="flex items-center justify-between pt-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              {channel ? 'Channel posts' : 'Latest posts'}
            </h2>
            <Dialog
              open={open}
              onOpenChange={(o) => {
                setOpen(o);
                if (o) {
                  setDraftTiers(tiers);
                  setDraftTags(tags);
                }
              }}
            >
              <DialogTrigger asChild>
                <button
                  type="button"
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm ${count ? 'border-brand bg-tint font-bold text-brand' : 'border-border bg-surface-2 font-medium'}`}
                >
                  <SlidersHorizontal className="size-4" /> Filter{' '}
                  {count > 0 && <span className="tabular-nums">({count})</span>}
                </button>
              </DialogTrigger>
              <DialogContent className="w-[92vw] max-w-md rounded-xl">
                <DialogHeader>
                  <DialogTitle>Filter posts</DialogTitle>
                </DialogHeader>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Tier / Program
                </p>
                <div className="border-b border-dashed border-border pb-2">
                  {TIERS.map((t) => (
                    <label key={t} className="flex cursor-pointer items-center gap-3 py-2 text-sm">
                      <Checkbox
                        checked={draftTiers.includes(t)}
                        onCheckedChange={(c) => setDraftTiers((d) => toggle(d, t, !!c))}
                      />{' '}
                      {t}
                    </label>
                  ))}
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Topic Tags
                </p>
                <TagMultiSelect options={TOPIC_TAGS} selected={draftTags} onChange={setDraftTags} />
                <DialogFooter className="flex-row justify-between gap-2 sm:justify-between">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setDraftTiers([]);
                      setDraftTags([]);
                    }}
                  >
                    Clear
                  </Button>
                  <Button
                    onClick={() => {
                      setTiers(draftTiers);
                      setTags(draftTags);
                      setOpen(false);
                    }}
                  >
                    Apply Filters
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {posts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center drafting-grid">
              <p className="font-semibold">No posts here yet.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Be the first to share — or adjust your filters.
              </p>
            </div>
          ) : (
            posts.map((p) => <PostCard key={p.id} post={p} />)
          )}
        </div>

        <aside className="sticky top-[88px] hidden space-y-4 lg:block">
          <ContinueStrip />
        </aside>
      </div>
    </div>
  );
}
