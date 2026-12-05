import {
  CornerDownRight,
  FileText,
  Heart,
  MessageCircle,
  Pin,
  Ruler,
  Send,
  Share2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { isLovableMode } from '@/config/env';
import type { Comment, Post, PostAttachment } from '@/data/community';
import { useCreateComment, useToggleCommentLike, useTogglePostLike } from '@/hooks/useCommunity';
import { apiFetch } from '@/lib/api-client';

function PostAttachmentPreview({ attachment }: { attachment: PostAttachment }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isLovableMode) return;
    let active = true;
    void apiFetch<{ url: string }>(`/api/v1/attachments/${attachment.id}/url`)
      .then((res) => {
        if (active) setUrl(res.url);
      })
      .catch(() => {
        // Ignore signed URL failure for unavailable objects
      });
    return () => {
      active = false;
    };
  }, [attachment.id]);

  if (!url) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs text-muted-foreground">
        <FileText className="size-4 shrink-0 text-brand" />
        <span className="truncate">{attachment.fileName}</span>
      </div>
    );
  }

  if (attachment.mimeType.startsWith('image/')) {
    return (
      <img
        src={url}
        alt={attachment.title ?? attachment.fileName}
        className="max-h-72 w-full rounded-lg border border-border object-cover"
      />
    );
  }

  if (attachment.mimeType.startsWith('video/')) {
    return (
      <video
        src={url}
        controls
        className="max-h-80 w-full rounded-lg border border-border bg-black"
      />
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs font-medium text-brand hover:underline"
    >
      <FileText className="size-4 shrink-0" />
      <span className="truncate">{attachment.fileName}</span>
    </a>
  );
}

export function PostCard({ post }: { post: Post }) {
  const togglePostLike = useTogglePostLike();
  const toggleCommentLike = useToggleCommentLike();
  const createComment = useCreateComment();

  const [mockLiked, setMockLiked] = useState(false);
  const [mockComments, setMockComments] = useState<Comment[]>(post.comments);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  const policy = post.effectiveReactions ?? {
    allowLikes: true,
    allowComments: true,
    showLikeCount: true,
    showCommentCount: true,
    childOverridable: true,
  };

  const comments = isLovableMode ? mockComments : post.comments;
  const liked = isLovableMode ? mockLiked : Boolean(post.likedByMe);
  const likeCount =
    !policy.showLikeCount || post.likes === null
      ? null
      : post.likes + (isLovableMode && mockLiked ? 1 : 0);
  const commentCount = !policy.showCommentCount
    ? null
    : isLovableMode
      ? comments.length
      : (post.commentsCount ?? comments.length);

  const topComments = comments.filter((c) => !c.parentCommentId);
  const repliesByParent = new Map<string, Comment[]>();
  for (const c of comments) {
    if (c.parentCommentId) {
      const list = repliesByParent.get(c.parentCommentId) ?? [];
      list.push(c);
      repliesByParent.set(c.parentCommentId, list);
    }
  }

  const handleToggleLike = () => {
    if (!policy.allowLikes) return;
    if (isLovableMode) {
      setMockLiked((l) => !l);
      return;
    }
    togglePostLike.mutate(post.id, {
      onError: (err) => toast.error(err instanceof Error ? err.message : 'Unable to like post'),
    });
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !policy.allowComments) return;

    if (isLovableMode) {
      setMockComments((cs) => [
        ...cs,
        {
          id: `mock-c-${Date.now()}`,
          parentCommentId: replyTo?.id ?? null,
          author: 'Priya R. [Demo]',
          text,
          likesCount: 0,
        },
      ]);
      setDraft('');
      setReplyTo(null);
      return;
    }

    try {
      await createComment.mutateAsync({
        postId: post.id,
        body: text,
        parentCommentId: replyTo?.id,
      });
      setDraft('');
      setReplyTo(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to post comment');
    }
  };

  const channelBadges =
    post.channelNames && post.channelNames.length > 0 ? post.channelNames : [post.channelName];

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
          {channelBadges.map((chName) => (
            <span
              key={chName}
              className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold"
            >
              # {chName}
            </span>
          ))}
          {post.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand"
            >
              {t}
            </span>
          ))}
        </div>
        {post.title && <h3 className="mt-3 text-base font-bold">{post.title}</h3>}
        {post.body && <p className="mt-2 text-sm leading-relaxed">{post.body}</p>}
        {post.attachments && post.attachments.length > 0 && (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {post.attachments.map((att) => (
              <PostAttachmentPreview key={att.id} attachment={att} />
            ))}
          </div>
        )}
        {post.preview && (!post.attachments || post.attachments.length === 0) && !post.title && (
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
        {policy.allowLikes && (
          <button
            type="button"
            aria-pressed={liked}
            onClick={handleToggleLike}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-surface-2 ${liked ? 'text-brand' : 'text-muted-foreground'}`}
          >
            <Heart className={`size-4 ${liked ? 'fill-current' : ''}`} />
            {likeCount !== null && <span className="tabular-nums">{likeCount}</span>}
          </button>
        )}

        {(policy.allowComments || comments.length > 0) && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-surface-2"
          >
            <MessageCircle className="size-4" />
            {commentCount !== null && <span className="tabular-nums">{commentCount}</span>}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(window.location.href);
            toast.success('Link copied');
          }}
          className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-surface-2"
        >
          <Share2 className="size-4" /> Share
        </button>
      </div>

      {open && (
        <div className="space-y-3 border-t border-dashed border-border p-4">
          {topComments.map((c, i) => {
            const replies = c.id ? (repliesByParent.get(c.id) ?? []) : [];
            return (
              <div key={c.id ?? i} className="space-y-2">
                <div className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-semibold">{c.author}</span>{' '}
                      <span className="text-muted-foreground">{c.text}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                      {policy.allowLikes && c.id && !isLovableMode && (
                        <button
                          type="button"
                          onClick={() =>
                            toggleCommentLike.mutate({ postId: post.id, commentId: c.id! })
                          }
                          className={`inline-flex items-center gap-1 hover:text-brand ${c.likedByMe ? 'font-bold text-brand' : ''}`}
                        >
                          <Heart className={`size-3 ${c.likedByMe ? 'fill-current' : ''}`} />
                          {policy.showLikeCount &&
                            c.likesCount !== null &&
                            c.likesCount !== undefined && (
                              <span className="tabular-nums">{c.likesCount}</span>
                            )}
                        </button>
                      )}
                      {policy.allowComments && c.id && (
                        <button
                          type="button"
                          onClick={() => setReplyTo(c)}
                          className="hover:text-brand"
                        >
                          Reply
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {replies.length > 0 && (
                  <div className="ml-6 space-y-1.5 border-l border-border pl-3">
                    {replies.map((rep, rIdx) => (
                      <div
                        key={rep.id ?? rIdx}
                        className="flex items-start justify-between gap-2 rounded-lg bg-surface-2/60 px-3 py-1.5 text-sm"
                      >
                        <div className="flex items-start gap-1.5">
                          <CornerDownRight className="mt-1 size-3 shrink-0 text-muted-foreground" />
                          <span>
                            <span className="font-semibold">{rep.author}</span>{' '}
                            <span className="text-muted-foreground">{rep.text}</span>
                          </span>
                        </div>
                        {policy.allowLikes && rep.id && !isLovableMode && (
                          <button
                            type="button"
                            onClick={() =>
                              toggleCommentLike.mutate({ postId: post.id, commentId: rep.id! })
                            }
                            className={`inline-flex shrink-0 items-center gap-1 text-xs ${rep.likedByMe ? 'font-bold text-brand' : 'text-muted-foreground hover:text-brand'}`}
                          >
                            <Heart className={`size-3 ${rep.likedByMe ? 'fill-current' : ''}`} />
                            {policy.showLikeCount &&
                              rep.likesCount !== null &&
                              rep.likesCount !== undefined && (
                                <span className="tabular-nums">{rep.likesCount}</span>
                              )}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {policy.allowComments ? (
            <form className="space-y-2" onSubmit={(e) => void handleAddComment(e)}>
              {replyTo && (
                <div className="flex items-center justify-between rounded bg-tint px-2.5 py-1 text-xs text-brand">
                  <span>Replying to {replyTo.author}</span>
                  <button type="button" onClick={() => setReplyTo(null)} className="underline">
                    Cancel
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  aria-label="Write a comment"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={replyTo ? `Reply to ${replyTo.author}...` : 'Write a comment...'}
                  className="h-9 min-w-0 flex-1 rounded-lg bg-surface-2 px-3 text-sm outline-hidden placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
                />
                <button
                  type="submit"
                  disabled={createComment.isPending}
                  aria-label="Post comment"
                  className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
                >
                  <Send className="size-4" />
                </button>
              </div>
            </form>
          ) : (
            <p className="text-xs text-muted-foreground">Comments are turned off for this post.</p>
          )}
        </div>
      )}
    </article>
  );
}
