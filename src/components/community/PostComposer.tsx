import { ImagePlus, Lock, Paperclip, Send, Video, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { Channel, ChannelGroup, ChannelPostingPolicy } from '@/data/community';
import { useCreatePost, usePostPolicies } from '@/hooks/useCommunity';
import { ChannelMultiSelect } from './ChannelMultiSelect';

const MEDIA_RULE_HINT: Record<ChannelPostingPolicy['mediaRule'], string> = {
  none: 'Text only (attachments disabled)',
  optional: 'Optional photos or videos',
  photo_only: 'Photos only (optional)',
  photo_required: 'Photo required',
  video_required: 'Video required',
  media_required: 'Photo or video required',
};

export function PostComposer({
  groups,
  activeChannel,
  onSuccess,
}: {
  groups: ChannelGroup[];
  activeChannel: Channel | null;
  onSuccess?: () => void;
}) {
  const createPost = useCreatePost();
  const { data: postPolicies } = usePostPolicies();

  const writableGroups = useMemo(
    () =>
      groups
        .map((g) => ({
          ...g,
          channels: g.channels.filter((c) => !c.locked && c.canPost !== false),
        }))
        .filter((g) => g.channels.length > 0),
    [groups],
  );

  const writableChannels = useMemo(
    () => writableGroups.flatMap((g) => g.channels),
    [writableGroups],
  );

  const [selectedChannelIds, setSelectedChannelIds] = useState<string[]>(() =>
    activeChannel && activeChannel.canPost !== false
      ? [activeChannel.id]
      : writableChannels[0]
        ? [writableChannels[0].id]
        : [],
  );
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [topicTag, setTopicTag] = useState('');
  const [policyId, setPolicyId] = useState<string>('');
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    if (activeChannel) {
      setSelectedChannelIds(activeChannel.canPost !== false ? [activeChannel.id] : []);
      return;
    }
    setSelectedChannelIds((prev) =>
      prev.length === 0 && writableChannels[0] ? [writableChannels[0].id] : prev,
    );
  }, [activeChannel, writableChannels]);

  if (activeChannel && activeChannel.canPost === false) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-border bg-card px-4 py-3 text-sm text-muted-foreground">
        <Lock className="size-4 shrink-0 text-brand" />
        <span>
          Only mentors/admins can create new posts in <strong>#{activeChannel.name}</strong>.
          {activeChannel.reactionPolicy?.allowComments !== false &&
            ' You can still reply to existing posts below.'}
        </span>
      </div>
    );
  }

  if (writableChannels.length === 0) {
    return null;
  }

  const primaryChannel =
    writableChannels.find((c) => c.id === selectedChannelIds[0]) ?? writableChannels[0]!;
  const policy: ChannelPostingPolicy = primaryChannel.postingPolicy ?? {
    allowLearnerPosts: true,
    requireTitle: false,
    requireDescription: true,
    mediaRule: 'optional',
    maxAttachments: 4,
  };
  const canOverrideReactions = primaryChannel.reactionPolicy?.childOverridable !== false;
  const acceptAttr =
    policy.mediaRule === 'photo_only' || policy.mediaRule === 'photo_required'
      ? 'image/*'
      : policy.mediaRule === 'video_required'
        ? 'video/*'
        : 'image/*,video/*';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedChannelIds.length === 0) {
      toast.error('Select at least one channel');
      return;
    }

    try {
      await createPost.mutateAsync({
        channelIds: selectedChannelIds,
        channelNames: writableChannels
          .filter((c) => selectedChannelIds.includes(c.id))
          .map((c) => c.name),
        title: title.trim(),
        body: body.trim(),
        topicTag: topicTag.trim() || undefined,
        policyId: canOverrideReactions && policyId ? policyId : null,
        files,
      });
      setTitle('');
      setBody('');
      setTopicTag('');
      setPolicyId('');
      setFiles([]);
      toast.success('Posted to community!');
      onSuccess?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to publish post');
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-3 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Share with community
        </span>
        <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          {MEDIA_RULE_HINT[policy.mediaRule]}
          {policy.requireDescription && policy.minDescriptionLength
            ? ` • Story min ${policy.minDescriptionLength} chars`
            : ''}
        </span>
      </div>

      {!activeChannel && (
        <ChannelMultiSelect
          groups={writableGroups}
          selectedIds={selectedChannelIds}
          onChange={setSelectedChannelIds}
        />
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={policy.requireTitle ? 'Title (required)*' : 'Title (optional)'}
          required={policy.requireTitle}
          className="h-9 rounded-lg border border-border bg-surface-2 px-3 text-sm outline-hidden focus:ring-1 focus:ring-ring sm:col-span-2"
        />
        <input
          value={topicTag}
          onChange={(e) => setTopicTag(e.target.value)}
          placeholder="Tag e.g. #ArmholeFit"
          className="h-9 rounded-lg border border-border bg-surface-2 px-3 text-sm outline-hidden focus:ring-1 focus:ring-ring"
        />
      </div>

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        required={policy.requireDescription}
        minLength={policy.requireDescription ? (policy.minDescriptionLength ?? 1) : undefined}
        placeholder={
          policy.requireDescription
            ? 'Share your story, measurements, or question...'
            : 'Add an optional caption...'
        }
        className="w-full rounded-lg border border-border bg-surface-2 p-3 text-sm outline-hidden placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
      />

      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((f, i) => (
            <span
              key={`${f.name}-${i}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-xs"
            >
              {f.type.startsWith('video/') ? (
                <Video className="size-3.5 text-brand" />
              ) : (
                <ImagePlus className="size-3.5 text-brand" />
              )}
              <span className="max-w-[160px] truncate">{f.name}</span>
              <button
                type="button"
                onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {policy.mediaRule !== 'none' && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-semibold hover:bg-muted">
              <Paperclip className="size-3.5 text-brand" />
              Attach{' '}
              {policy.mediaRule === 'video_required'
                ? 'Video'
                : policy.mediaRule === 'photo_only' || policy.mediaRule === 'photo_required'
                  ? 'Photo'
                  : 'Media'}
              <input
                type="file"
                accept={acceptAttr}
                multiple={policy.maxAttachments > 1}
                className="sr-only"
                onChange={(e) => {
                  const chosen = Array.from(e.target.files ?? []);
                  if (chosen.length === 0) return;
                  setFiles((prev) => [...prev, ...chosen].slice(0, policy.maxAttachments));
                  e.target.value = '';
                }}
              />
            </label>
          )}

          {canOverrideReactions && postPolicies.length > 0 && (
            <select
              value={policyId}
              onChange={(e) => setPolicyId(e.target.value)}
              aria-label="Post reaction policy"
              className="h-8 rounded-lg border border-border bg-surface-2 px-2.5 text-xs text-muted-foreground outline-hidden"
            >
              <option value="">Reaction policy: Channel default</option>
              {postPolicies.map((pol) => (
                <option key={pol.id} value={pol.id}>
                  {pol.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <Button type="submit" size="sm" disabled={createPost.isPending} className="gap-1.5">
          <Send className="size-3.5" />
          {createPost.isPending ? 'Posting...' : 'Post'}
        </Button>
      </div>
    </form>
  );
}
