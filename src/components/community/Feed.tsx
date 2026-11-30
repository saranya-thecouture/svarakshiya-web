import { ArrowLeft, Hash, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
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
import type { Channel } from '@/data/community';
import { useCommunityMeta, useCommunityPosts } from '@/hooks/useCommunity';
import { LiveBanner } from './LiveBanner';
import { ContinueStrip, Leaderboard } from './FeedWidgets';
import { PostCard } from './PostCard';

function toggle(list: string[], v: string, on: boolean) {
  return on ? [...list, v] : list.filter((x) => x !== v);
}

export function Feed({ channel, onBack }: { channel: Channel | null; onBack: () => void }) {
  const { data: POSTS } = useCommunityPosts();
  const { tiers: TIERS, topicTags: TOPIC_TAGS } = useCommunityMeta();
  const [tiers, setTiers] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [draftTiers, setDraftTiers] = useState<string[]>([]);
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const count = tiers.length + tags.length;

  const posts = POSTS.filter((p) => {
    if (channel && p.channelId !== channel.id) return false;
    if (tiers.length && !tiers.includes(p.tier)) return false;
    if (tags.length && !p.tags.some((t) => tags.includes(t))) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-[780px] space-y-4 px-5 py-6">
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
        <>
          <h1 className="sr-only">Community Feed</h1>
          <LiveBanner />
          <ContinueStrip />
          <Leaderboard />
        </>
      )}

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
            <div className="flex flex-wrap gap-2">
              {TOPIC_TAGS.map((t) => {
                const on = draftTags.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDraftTags((d) => toggle(d, t, !on))}
                    className={`rounded-full border px-3 py-1.5 text-sm ${on ? 'border-brand bg-tint font-bold text-brand' : 'border-border bg-surface-2'}`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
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
  );
}
