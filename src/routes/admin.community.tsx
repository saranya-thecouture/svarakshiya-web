import { createFileRoute } from '@tanstack/react-router';
import { FolderPlus, GripVertical, Hash, Pencil, Plus, Shield, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { confirmDialog } from '@/components/ui/confirm-dialog';
import {
  useAdminCommunity,
  useAdminCommunityMutations,
  useAdminRoles,
  type AdminChannel,
  type AdminPolicy,
  type AdminPolicyConfig,
  type AdminRole,
  type AdminSection,
  type PolicyMediaRule,
} from '@/hooks/useAdmin';

export const Route = createFileRoute('/admin/community')({
  component: AdminCommunityPage,
});

const MEDIA_RULES: { value: PolicyMediaRule; label: string }[] = [
  { value: 'none', label: 'No media allowed' },
  { value: 'optional', label: 'Optional photo or video' },
  { value: 'photo_only', label: 'Photos only' },
  { value: 'photo_required', label: 'Photo required' },
  { value: 'video_required', label: 'Video required' },
  { value: 'media_required', label: 'Photo or video required' },
];

const DEFAULT_POLICY_CONFIG: AdminPolicyConfig = {
  posting: {
    allowLearnerPosts: true,
    requireTitle: false,
    requireDescription: true,
    mediaRule: 'optional',
    maxAttachments: 4,
  },
  reactions: {
    allowLikes: true,
    allowComments: true,
    showLikeCount: true,
    showCommentCount: true,
  },
};

function AdminCommunityPage() {
  const { data: communityData, isLoading } = useAdminCommunity();
  const { data: rolesData } = useAdminRoles();
  const mutations = useAdminCommunityMutations();

  const sections = communityData?.sections ?? [];
  const policies = communityData?.policies ?? [];
  const roles = rolesData?.roles ?? [];

  const [creatingSection, setCreatingSection] = useState(false);
  const [secName, setSecName] = useState('');
  const [secTag, setSecTag] = useState('');
  const [secRank, setSecRank] = useState('10');

  const [creatingPolicy, setCreatingPolicy] = useState(false);
  const [polName, setPolName] = useState('');
  const [polDesc, setPolDesc] = useState('');
  const [polConfig, setPolConfig] = useState<AdminPolicyConfig>(DEFAULT_POLICY_CONFIG);
  const [dragItem, setDragItem] = useState<
    | { kind: 'section'; sectionId: string }
    | { kind: 'channel'; channelId: string; fromSectionId: string }
    | null
  >(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secName.trim()) return;
    try {
      await mutations.createSection.mutateAsync({
        name: secName.trim(),
        tag: secTag.trim() || null,
        minRoleRank: Number(secRank) || 10,
      });
      setSecName('');
      setSecTag('');
      setCreatingSection(false);
      toast.success('Section created');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create section');
    }
  };

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!polName.trim()) return;
    try {
      await mutations.createPolicy.mutateAsync({
        name: polName.trim(),
        description: polDesc.trim(),
        config: polConfig,
      });
      setPolName('');
      setPolDesc('');
      setPolConfig(DEFAULT_POLICY_CONFIG);
      setCreatingPolicy(false);
      toast.success('Policy created');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create policy');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Sections & Channels */}
      <section className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Sections &amp; Channels ({sections.length})
          </h2>
          <Button
            type="button"
            size="sm"
            onClick={() => setCreatingSection((v) => !v)}
            className="gap-1.5"
          >
            <FolderPlus className="size-4" />
            New Section
          </Button>
        </div>

        {creatingSection && (
          <form
            onSubmit={handleCreateSection}
            className="space-y-3 rounded-xl border border-border bg-card p-4"
          >
            <h3 className="text-sm font-bold text-foreground">Create Section</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="sec-name">Section Name</Label>
                <Input
                  id="sec-name"
                  value={secName}
                  onChange={(e) => setSecName(e.target.value)}
                  placeholder="e.g. Pattern Drafting"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Min Tier</Label>
                <Select value={secRank} onValueChange={setSecRank}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((r) => (
                      <SelectItem key={r.id} value={String(r.rank)}>
                        {r.name} ({r.rank})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="sec-tag">Tag (optional)</Label>
              <Input
                id="sec-tag"
                value={secTag}
                onChange={(e) => setSecTag(e.target.value)}
                placeholder="e.g. VIP, Q&A"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCreatingSection(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={mutations.createSection.isPending}>
                Create Section
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {sections.map((section, sIdx) => (
            <SectionCard
              key={section.id}
              section={section}
              index={sIdx}
              allSections={sections}
              policies={policies}
              roles={roles}
              dragItem={dragItem}
              dropTarget={dropTarget}
              onDragStart={setDragItem}
              onDragEnd={() => {
                setDragItem(null);
                setDropTarget(null);
              }}
              onSetDropTarget={setDropTarget}
            />
          ))}
          {sections.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No community sections yet.
            </p>
          )}
        </div>
      </section>

      {/* Right: Channel Policies */}
      <section className="space-y-4 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Channel Policies ({policies.length})
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCreatingPolicy((v) => !v)}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            New Policy
          </Button>
        </div>

        {creatingPolicy && (
          <form
            onSubmit={handleCreatePolicy}
            className="space-y-3 rounded-xl border border-border bg-card p-4"
          >
            <h3 className="text-sm font-bold text-foreground">Create Policy</h3>
            <div className="space-y-1">
              <Label htmlFor="pol-name">Policy Name</Label>
              <Input
                id="pol-name"
                value={polName}
                onChange={(e) => setPolName(e.target.value)}
                placeholder="e.g. Photo Showcase Required"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="pol-desc">Description</Label>
              <Input
                id="pol-desc"
                value={polDesc}
                onChange={(e) => setPolDesc(e.target.value)}
                placeholder="Learners must attach a garment photo"
              />
            </div>
            <PolicyConfigFields config={polConfig} onChange={setPolConfig} />
            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCreatingPolicy(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={mutations.createPolicy.isPending}>
                Create Policy
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {policies.map((pol) => (
            <PolicyCard key={pol.id} policy={pol} />
          ))}
        </div>
      </section>
    </div>
  );
}

type CommunityDragItem =
  | { kind: 'section'; sectionId: string }
  | { kind: 'channel'; channelId: string; fromSectionId: string }
  | null;

function SectionCard({
  section,
  index,
  allSections,
  policies,
  roles,
  dragItem,
  dropTarget,
  onDragStart,
  onDragEnd,
  onSetDropTarget,
}: {
  section: AdminSection;
  index: number;
  allSections: AdminSection[];
  policies: AdminPolicy[];
  roles: AdminRole[];
  dragItem: CommunityDragItem;
  dropTarget: string | null;
  onDragStart: (item: CommunityDragItem) => void;
  onDragEnd: () => void;
  onSetDropTarget: (id: string | null) => void;
}) {
  const mutations = useAdminCommunityMutations();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(section.name);
  const [minRank, setMinRank] = useState(String(section.minRoleRank));

  const [addingChannel, setAddingChannel] = useState(false);
  const [chName, setChName] = useState('');
  const [chDesc, setChDesc] = useState('');
  const [chPolicyId, setChPolicyId] = useState<string>('none');
  const [chReadRank, setChReadRank] = useState(String(section.minRoleRank));
  const [chWriteRank, setChWriteRank] = useState(String(section.minRoleRank));

  const handleSaveSection = async () => {
    if (!name.trim()) return;
    try {
      await mutations.updateSection.mutateAsync({
        sectionId: section.id,
        name: name.trim(),
        minRoleRank: Number(minRank) || 10,
      });
      setEditing(false);
      toast.success('Section updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update section');
    }
  };

  const handleDeleteSection = async () => {
    const confirmed = await confirmDialog({
      title: `Delete section "${section.name}"?`,
      description: 'Its channels and their posts go with it.',
      confirmLabel: 'Delete section',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await mutations.deleteSection.mutateAsync(section.id);
      toast.success('Section deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete section');
    }
  };

  const handleAddChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chName.trim()) return;
    try {
      await mutations.createChannel.mutateAsync({
        sectionId: section.id,
        name: chName.trim(),
        description: chDesc.trim(),
        policyId: chPolicyId === 'none' ? null : chPolicyId,
        minRoleRank: Number(chReadRank) || 10,
        minWriteRoleRank: Number(chWriteRank) || 10,
      });
      setChName('');
      setChDesc('');
      setAddingChannel(false);
      toast.success('Channel created');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create channel');
    }
  };

  const handleDropOnSection = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSetDropTarget(null);
    if (!dragItem) return;

    if (dragItem.kind === 'section' && dragItem.sectionId !== section.id) {
      const fromIdx = allSections.findIndex((s) => s.id === dragItem.sectionId);
      if (fromIdx === -1) return;
      const ids = allSections.map((s) => s.id);
      const [moved] = ids.splice(fromIdx, 1);
      ids.splice(index, 0, moved!);
      onDragEnd();
      try {
        await mutations.reorderSections.mutateAsync(ids);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to reorder sections');
      }
      return;
    }

    if (dragItem.kind === 'channel' && dragItem.fromSectionId !== section.id) {
      const channelId = dragItem.channelId;
      onDragEnd();
      try {
        await mutations.updateChannel.mutateAsync({ channelId, sectionId: section.id });
        toast.success(`Moved channel to "${section.name}"`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to move channel');
      }
    }
  };

  const handleDropOnChannel = async (targetIdx: number, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSetDropTarget(null);
    if (!dragItem || dragItem.kind !== 'channel') return;

    if (dragItem.fromSectionId === section.id) {
      const fromIdx = section.channels.findIndex((c) => c.id === dragItem.channelId);
      if (fromIdx === -1 || fromIdx === targetIdx) {
        onDragEnd();
        return;
      }
      const ids = section.channels.map((c) => c.id);
      const [moved] = ids.splice(fromIdx, 1);
      ids.splice(targetIdx, 0, moved!);
      onDragEnd();
      try {
        await mutations.reorderChannels.mutateAsync({ sectionId: section.id, channelIds: ids });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to reorder channels');
      }
      return;
    }

    const channelId = dragItem.channelId;
    onDragEnd();
    try {
      await mutations.updateChannel.mutateAsync({
        channelId,
        sectionId: section.id,
        position: targetIdx,
      });
      toast.success(`Moved channel to "${section.name}"`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to move channel');
    }
  };

  const isSectionDropTarget = dropTarget === `sec:${section.id}`;

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.stopPropagation();
        onDragStart({ kind: 'section', sectionId: section.id });
      }}
      onDragEnd={onDragEnd}
      onDragOver={(e) => {
        if (!dragItem) return;
        e.preventDefault();
        onSetDropTarget(`sec:${section.id}`);
      }}
      onDragLeave={() => {
        if (dropTarget === `sec:${section.id}`) onSetDropTarget(null);
      }}
      onDrop={handleDropOnSection}
      className={`rounded-xl border p-4 transition-all ${
        isSectionDropTarget ? 'border-brand bg-tint/40 ring-2 ring-brand' : 'border-border bg-card'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {editing ? (
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-8 w-48 text-sm"
            />
            <Select value={minRank} onValueChange={setMinRank}>
              <SelectTrigger className="h-8 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={String(r.rank)}>
                    {r.name} ({r.rank})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="button" size="sm" onClick={handleSaveSection}>
              Save
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing" />
            <h3 className="text-sm font-bold text-foreground">{section.name}</h3>
            {section.tag && <Badge variant="secondary">{section.tag}</Badge>}
            <span className="text-[11px] text-muted-foreground">
              Min rank {section.minRoleRank}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAddingChannel((v) => !v)}
            className="h-7 text-xs"
          >
            <Plus className="mr-1 size-3" />
            Channel
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => setEditing(true)}
            aria-label="Edit section"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 text-destructive hover:text-destructive"
            onClick={handleDeleteSection}
            aria-label="Delete section"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {addingChannel && (
        <form
          onSubmit={handleAddChannel}
          className="mt-3 space-y-2.5 rounded-lg border border-border bg-surface-2/40 p-3"
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Input
              value={chName}
              onChange={(e) => setChName(e.target.value)}
              placeholder="Channel name (e.g. kurti-showcase)"
              required
            />
            <Select value={chPolicyId} onValueChange={setChPolicyId}>
              <SelectTrigger>
                <SelectValue placeholder="Assign policy..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No policy (default)</SelectItem>
                {policies.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Input
            value={chDesc}
            onChange={(e) => setChDesc(e.target.value)}
            placeholder="Channel description..."
          />
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[11px]">Read Min Tier</Label>
              <Select value={chReadRank} onValueChange={setChReadRank}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r.id} value={String(r.rank)}>
                      {r.name} ({r.rank})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Write Min Tier</Label>
              <Select value={chWriteRank} onValueChange={setChWriteRank}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r.id} value={String(r.rank)}>
                      {r.name} ({r.rank})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setAddingChannel(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={mutations.createChannel.isPending}>
              Create Channel
            </Button>
          </div>
        </form>
      )}

      <ul className="mt-3 space-y-2">
        {section.channels.map((ch, cIdx) => (
          <ChannelRow
            key={ch.id}
            channel={ch}
            sectionId={section.id}
            policies={policies}
            roles={roles}
            dragItem={dragItem}
            isDropTarget={dropTarget === `ch:${ch.id}`}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDragOver={() => onSetDropTarget(`ch:${ch.id}`)}
            onDrop={(e) => void handleDropOnChannel(cIdx, e)}
          />
        ))}
        {section.channels.length === 0 && (
          <li className="text-xs text-muted-foreground">
            No channels in this section — add one or drop a channel here.
          </li>
        )}
      </ul>
    </div>
  );
}

function ChannelRow({
  channel,
  sectionId,
  policies,
  roles,
  dragItem,
  isDropTarget,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}: {
  channel: AdminChannel;
  sectionId: string;
  policies: AdminPolicy[];
  roles: AdminRole[];
  dragItem: CommunityDragItem;
  isDropTarget: boolean;
  onDragStart: (item: CommunityDragItem) => void;
  onDragEnd: () => void;
  onDragOver: () => void;
  onDrop: (e: React.DragEvent) => void;
}) {
  const mutations = useAdminCommunityMutations();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(channel.name);
  const [desc, setDesc] = useState(channel.description);
  const [policyId, setPolicyId] = useState(channel.policyId ?? 'none');
  const [readRank, setReadRank] = useState(String(channel.minRoleRank));
  const [writeRank, setWriteRank] = useState(String(channel.minWriteRoleRank));

  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      await mutations.updateChannel.mutateAsync({
        channelId: channel.id,
        name: name.trim(),
        description: desc,
        policyId: policyId === 'none' ? null : policyId,
        minRoleRank: Number(readRank) || 10,
        minWriteRoleRank: Number(writeRank) || 10,
      });
      setEditing(false);
      toast.success('Channel updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update channel');
    }
  };

  const handleDelete = async () => {
    const confirmed = await confirmDialog({
      title: `Delete channel "#${channel.name}"?`,
      description: 'Its posts and comments go with it.',
      confirmLabel: 'Delete channel',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await mutations.deleteChannel.mutateAsync(channel.id);
      toast.success('Channel deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete channel');
    }
  };

  return (
    <li
      draggable
      onDragStart={(e) => {
        e.stopPropagation();
        onDragStart({ kind: 'channel', channelId: channel.id, fromSectionId: sectionId });
      }}
      onDragEnd={onDragEnd}
      onDragOver={(e) => {
        if (dragItem?.kind === 'channel' && dragItem.channelId !== channel.id) {
          e.preventDefault();
          e.stopPropagation();
          onDragOver();
        }
      }}
      onDrop={onDrop}
      className={`rounded-lg border px-3 py-2.5 transition-all ${
        isDropTarget ? 'border-brand bg-tint/40 ring-2 ring-brand' : 'border-border bg-surface-2/30'
      }`}
    >
      {editing ? (
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Input value={name} onChange={(e) => setName(e.target.value)} className="h-8 text-xs" />
            <Select value={policyId} onValueChange={setPolicyId}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No policy</SelectItem>
                {policies.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Description"
            className="h-8 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <Select value={readRank} onValueChange={setReadRank}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={String(r.rank)}>
                    Read: {r.name} ({r.rank})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={writeRank} onValueChange={setWriteRank}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={String(r.rank)}>
                    Write: {r.name} ({r.rank})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <GripVertical className="size-3.5 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Hash className="size-3.5 text-brand" />
                <span className="truncate text-xs font-bold text-foreground">{channel.name}</span>
                {channel.policyName && (
                  <Badge variant="outline" className="text-[10px]">
                    <Shield className="mr-1 size-2.5" />
                    {channel.policyName}
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                Read ≥ {channel.minRoleRank} • Write ≥ {channel.minWriteRoleRank}
                {channel.description ? ` • ${channel.description}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => setEditing(true)}
              aria-label="Edit channel"
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 text-destructive hover:text-destructive"
              onClick={handleDelete}
              aria-label="Delete channel"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

function PolicyCard({ policy }: { policy: AdminPolicy }) {
  const mutations = useAdminCommunityMutations();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(policy.name);
  const [desc, setDesc] = useState(policy.description);
  const [config, setConfig] = useState<AdminPolicyConfig>(policy.config);

  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      await mutations.updatePolicy.mutateAsync({
        policyId: policy.id,
        name: name.trim(),
        description: desc,
        config,
      });
      setEditing(false);
      toast.success('Policy updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update policy');
    }
  };

  const handleDelete = async () => {
    const confirmed = await confirmDialog({
      title: `Delete policy "${policy.name}"?`,
      description: 'Channels using it fall back to the default policy.',
      confirmLabel: 'Delete policy',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await mutations.deletePolicy.mutateAsync(policy.id);
      toast.success('Policy deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete policy');
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      {editing ? (
        <div className="space-y-3">
          <Input value={name} onChange={(e) => setName(e.target.value)} className="h-8 text-sm" />
          <Input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Description"
            className="h-8 text-xs"
          />
          <PolicyConfigFields config={config} onChange={setConfig} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleSave}>
              Save Policy
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-foreground">{policy.name}</div>
              {policy.description && (
                <p className="text-xs text-muted-foreground">{policy.description}</p>
              )}
            </div>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={() => setEditing(true)}
                aria-label="Edit policy"
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 text-destructive hover:text-destructive"
                onClick={handleDelete}
                aria-label="Delete policy"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <Badge variant="secondary">
              {policy.config?.posting?.allowLearnerPosts ? 'Learners can post' : 'Admin-only posts'}
            </Badge>
            <Badge variant="outline">
              Media: {policy.config?.posting?.mediaRule ?? 'optional'}
            </Badge>
            {policy.config?.reactions?.allowComments && <Badge variant="outline">Comments</Badge>}
            {policy.config?.reactions?.allowLikes && <Badge variant="outline">Likes</Badge>}
          </div>
        </div>
      )}
    </div>
  );
}

function PolicyConfigFields({
  config,
  onChange,
}: {
  config: AdminPolicyConfig;
  onChange: (next: AdminPolicyConfig) => void;
}) {
  return (
    <div className="space-y-2.5 rounded-lg border border-border bg-surface-2/40 p-3 text-xs">
      <div className="flex items-center justify-between">
        <span>Allow learner posts</span>
        <Switch
          checked={config.posting.allowLearnerPosts}
          onCheckedChange={(v) =>
            onChange({ ...config, posting: { ...config.posting, allowLearnerPosts: v } })
          }
        />
      </div>
      <div className="flex items-center justify-between">
        <span>Require post title</span>
        <Switch
          checked={config.posting.requireTitle}
          onCheckedChange={(v) =>
            onChange({ ...config, posting: { ...config.posting, requireTitle: v } })
          }
        />
      </div>
      <div className="flex items-center justify-between">
        <span>Allow likes</span>
        <Switch
          checked={config.reactions.allowLikes}
          onCheckedChange={(v) =>
            onChange({ ...config, reactions: { ...config.reactions, allowLikes: v } })
          }
        />
      </div>
      <div className="flex items-center justify-between">
        <span>Allow comments</span>
        <Switch
          checked={config.reactions.allowComments}
          onCheckedChange={(v) =>
            onChange({ ...config, reactions: { ...config.reactions, allowComments: v } })
          }
        />
      </div>
      <div className="space-y-1">
        <Label className="text-[11px]">Media Rule</Label>
        <Select
          value={config.posting.mediaRule}
          onValueChange={(v) =>
            onChange({
              ...config,
              posting: { ...config.posting, mediaRule: v as PolicyMediaRule },
            })
          }
        >
          <SelectTrigger className="h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MEDIA_RULES.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
