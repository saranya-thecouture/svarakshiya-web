import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Hash,
  Headset,
  Lock,
  MessageSquare,
  Plus,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { Channel } from '@/data/community';
import { useChannelGroups } from '@/hooks/useCommunity';
import { useUI } from '@/components/layout/ui-context';

export type CommunityView = 'feed' | 'messages' | 'support';

interface Props {
  view: CommunityView;
  activeChannel: string | null;
  unread: Record<string, number>;
  messagesUnread: number;
  supportUnread: number;
  collapsed: boolean;
  onToggleCollapsed?: () => void;
  onSelectFeed: () => void;
  onSelectMessages: () => void;
  onSelectSupport: () => void;
  onSelectChannel: (c: Channel) => void;
  onOpenCreatePost?: () => void;
}

export function CommunitySidebar(p: Props) {
  const { openDialog } = useUI();
  const { data: CHANNEL_GROUPS } = useChannelGroups();
  const [closedGroups, setClosedGroups] = useState<string[]>([]);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const c = p.collapsed;

  const tabCls = (active: boolean) =>
    `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${active ? 'bg-tint font-bold text-brand' : 'font-medium text-foreground hover:bg-surface-2'} ${c ? 'justify-center px-0' : ''}`;

  return (
    <div className="relative flex h-full flex-col">
      {p.onToggleCollapsed && (
        <button
          type="button"
          aria-label={c ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={p.onToggleCollapsed}
          className="absolute -right-3 top-5 z-10 flex size-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground"
        >
          {c ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
        </button>
      )}
      <div className="p-3">
        <Popover open={createMenuOpen} onOpenChange={setCreateMenuOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Create"
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Plus className="size-4" /> {!c && 'Create'}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 p-2">
            {[
              { t: 'Post on Feed', d: 'Share with all Svarakshiya learners', i: Compass },
              { t: 'Post in a Channel', d: 'Post inside a specific course or tier group', i: Hash },
            ].map(({ t, d, i: Icon }) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  p.onOpenCreatePost?.();
                }}
                className="flex w-full gap-3 rounded-lg p-3 text-left hover:bg-surface-2"
              >
                <Icon className="mt-0.5 size-4 shrink-0 text-brand" />
                <span>
                  <span className="block text-sm font-semibold">{t}</span>
                  <span className="text-xs text-muted-foreground">{d}</span>
                </span>
              </button>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-1 border-b border-border px-3 pb-3">
        <button
          type="button"
          onClick={p.onSelectFeed}
          className={tabCls(p.view === 'feed' && !p.activeChannel)}
          title="Feed"
        >
          <Compass className="size-[18px] shrink-0" /> {!c && 'Feed'}
        </button>
        <button
          type="button"
          onClick={p.onSelectMessages}
          className={`${tabCls(p.view === 'messages')} relative`}
          title="Messages"
        >
          <MessageSquare className="size-[18px] shrink-0" />
          {!c && <span className="flex-1 text-left">Messages</span>}
          {p.messagesUnread > 0 && (
            <span
              className={`flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground tabular-nums ${c ? 'absolute right-1 top-0.5 size-4' : ''}`}
            >
              {p.messagesUnread}
            </span>
          )}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        {CHANNEL_GROUPS.map((g) => {
          const open = !closedGroups.includes(g.id);
          const groupUnread = g.channels.some((ch) => (p.unread[ch.id] ?? 0) > 0);
          return (
            <div key={g.id} className="py-1">
              {!c && (
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() =>
                    setClosedGroups((s) => (open ? [...s, g.id] : s.filter((x) => x !== g.id)))
                  }
                  className="flex w-full items-start gap-1.5 px-1 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground"
                >
                  {open ? (
                    <ChevronDown className="mt-px size-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="mt-px size-3.5 shrink-0" />
                  )}
                  <span className="min-w-0">
                    {g.title}
                    {g.hasNew && groupUnread && <span className="ml-1 text-destructive">•</span>}
                    {g.tag && (
                      <span className="block text-[9.5px] font-semibold normal-case tracking-normal opacity-80">
                        {g.tag}
                      </span>
                    )}
                  </span>
                </button>
              )}
              {(open || c) &&
                g.channels.map((ch) => {
                  const active = p.activeChannel === ch.id && p.view === 'feed';
                  const count = p.unread[ch.id] ?? 0;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      title={ch.name}
                      onClick={() =>
                        ch.locked ? openDialog('upgrade', ch.name) : p.onSelectChannel(ch)
                      }
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors ${active ? 'bg-tint font-bold text-brand' : ch.locked ? 'text-muted-foreground hover:bg-surface-2' : 'text-foreground hover:bg-surface-2'} ${c ? 'justify-center px-0' : ''}`}
                    >
                      {g.id === 'masterclass' ? (
                        <Users className="size-5 shrink-0" />
                      ) : (
                        <Hash className="size-5 shrink-0" />
                      )}
                      {!c && <span className="min-w-0 flex-1 truncate">{ch.name}</span>}
                      {!c && ch.locked && <Lock className="size-3.5 shrink-0" />}
                      {!c && count > 0 && (
                        <span className="shrink-0 rounded-full bg-destructive px-1.5 py-px text-[10px] font-bold text-destructive-foreground tabular-nums">
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={p.onSelectSupport}
        className={`relative flex w-full items-center gap-3 border-t border-border py-3.5 text-sm transition-colors ${p.view === 'support' ? 'bg-tint font-bold text-brand' : 'font-medium text-foreground hover:bg-surface-2'} ${c ? 'justify-center px-0' : 'px-6'}`}
        title="Support"
      >
        <Headset className="size-[18px] shrink-0" />
        {!c && <span className="flex-1 text-left">Support</span>}
        {p.supportUnread > 0 && (
          <span
            className={`flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground tabular-nums ${c ? 'absolute right-1 top-1.5 size-4' : ''}`}
          >
            {p.supportUnread}
          </span>
        )}
      </button>
    </div>
  );
}
