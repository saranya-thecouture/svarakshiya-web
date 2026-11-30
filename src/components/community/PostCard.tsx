import { Heart, MessageCircle, Pin, Ruler, Send, Share2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { Comment, Post } from '@/data/community';

export function PostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false);
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>(post.comments);
  const [draft, setDraft] = useState('');

  return (
    <article
      className={`rounded-xl border bg-card ${post.pinned ? 'border-brand/40' : 'border-border'}`}
    >
      {post.pinned && (
        <div className="flex items-center gap-1.5 border-b border-border px-4 py-2 text-xs font-bold text-brand">
          <Pin className="size-3.5" /> Pinned
        </div>
      )}
      <div className="p-4">
        <header className="flex items-start gap-3">
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${post.pinned ? 'bg-primary text-primary-foreground' : 'bg-tint text-brand'}`}
          >
            {post.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">{post.author}</p>
            <p className="text-xs text-muted-foreground">
              {post.role}
              {!post.pinned && ` • ${post.time}`}
            </p>
          </div>
        </header>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold">
            # {post.channelName}
          </span>
          {post.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand"
            >
              {t}
            </span>
          ))}
        </div>
        <p className="mt-3 text-sm leading-relaxed">{post.body}</p>
        {post.preview && (
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-surface-2 p-3 drafting-grid">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-card text-brand">
              <Ruler className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{post.preview.title}</span>
              <span className="text-xs text-muted-foreground">{post.preview.meta}</span>
            </span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-1 border-t border-border px-2 py-1.5">
        <button
          type="button"
          aria-pressed={liked}
          onClick={() => setLiked((l) => !l)}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-surface-2 ${liked ? 'text-brand' : 'text-muted-foreground'}`}
        >
          <Heart className={`size-4 ${liked ? 'fill-current' : ''}`} />
          <span className="tabular-nums">{post.likes + (liked ? 1 : 0)}</span>
        </button>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-surface-2"
        >
          <MessageCircle className="size-4" />{' '}
          <span className="tabular-nums">{comments.length}</span>
        </button>
        <button
          type="button"
          onClick={() => toast('Link copied [Demo]')}
          className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-surface-2"
        >
          <Share2 className="size-4" /> Share
        </button>
      </div>
      {open && (
        <div className="space-y-3 border-t border-dashed border-border p-4">
          {comments.map((c, i) => (
            <div key={i} className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
              <span className="font-semibold">{c.author}</span>{' '}
              <span className="text-muted-foreground">{c.text}</span>
            </div>
          ))}
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim()) return;
              setComments((cs) => [...cs, { author: 'Priya R. [Demo]', text: draft.trim() }]);
              setDraft('');
            }}
          >
            <input
              aria-label="Write a comment"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a comment..."
              className="h-9 min-w-0 flex-1 rounded-lg bg-surface-2 px-3 text-sm outline-hidden placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
            />
            <button
              type="submit"
              aria-label="Post comment"
              className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
