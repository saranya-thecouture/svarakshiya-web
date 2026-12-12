import { createFileRoute, useRouterState } from '@tanstack/react-router';
import { PanelLeft } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import type { Channel } from '@/data/community';
import { useChannelGroups } from '@/hooks/useCommunity';
import { useMessageThreads } from '@/hooks/useMessages';
import { CommunitySidebar, type CommunityView } from '@/components/community/CommunitySidebar';
import { Feed } from '@/components/community/Feed';
import { PostComposer } from '@/components/community/PostComposer';
import { Inbox } from '@/components/messages/Inbox';

export const Route = createFileRoute('/community')({
  head: () => ({
    meta: [
      { title: 'Community Hub — Svarakshiya Institute of Fashion Academy' },
      {
        name: 'description',
        content:
          'Ask fit questions, share your stitched kurtis and chat with Saranya and fellow learners.',
      },
      { property: 'og:title', content: 'Community Hub — Svarakshiya Institute of Fashion Academy' },
      {
        property: 'og:description',
        content:
          'Ask fit questions, share your stitched kurtis and chat with Saranya and fellow learners.',
      },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: CommunityPage,
});

function CommunityPage() {
  const { data: channelGroups } = useChannelGroups();
  const { data: dmThreads } = useMessageThreads();
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const [view, setView] = useState<CommunityView>(() => {
    const v = new URLSearchParams(searchStr).get('view');
    return v === 'messages' || v === 'support' ? v : 'feed';
  });
  const [channel, setChannel] = useState<Channel | null>(null);
  const [initialThreadId, setInitialThreadId] = useState<string | null>(() =>
    new URLSearchParams(searchStr).get('thread'),
  );
  const [unread, setUnread] = useState<Record<string, number>>(() =>
    Object.fromEntries(channelGroups.flatMap((g) => g.channels).map((c) => [c.id, c.unread ?? 0])),
  );
  const [messagesUnread, setMessagesUnread] = useState(0);
  const [supportUnread, setSupportUnread] = useState(0);
  const computedMessagesUnread =
    view === 'messages'
      ? messagesUnread
      : dmThreads.filter((t) => t.kind !== 'support' && t.unread > 0).length;
  const computedSupportUnread =
    view === 'support'
      ? supportUnread
      : dmThreads.filter((t) => t.kind === 'support' && t.unread > 0).length;
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const onUnreadChange = useCallback(
    (n: number) => {
      if (view === 'support') setSupportUnread(n);
      else setMessagesUnread(n);
    },
    [view],
  );
  const onConsumeInitialThread = useCallback(() => setInitialThreadId(null), []);

  useEffect(() => {
    const params = new URLSearchParams(searchStr);
    const viewParam = params.get('view');
    const threadParam = params.get('thread');
    const channelParam = params.get('channel');

    if (viewParam === 'messages' || viewParam === 'support') {
      setView(viewParam);
      if (threadParam) setInitialThreadId(threadParam);
    } else if (channelParam) {
      const matched = channelGroups.flatMap((g) => g.channels).find((c) => c.id === channelParam);
      if (matched) {
        setView('feed');
        setChannel(matched);
        setUnread((u) => ({ ...u, [matched.id]: 0 }));
      }
    }
  }, [searchStr, channelGroups]);

  useEffect(() => {
    const handler = (event: Event) => {
      const incomingChannelIds = (event as CustomEvent<string[]>).detail ?? [];
      setUnread((prev) => {
        const next = { ...prev };
        for (const chId of incomingChannelIds) {
          if (chId !== channel?.id) {
            next[chId] = (next[chId] ?? 0) + 1;
          }
        }
        return next;
      });
    };
    window.addEventListener('svarakshiya:post-created', handler);
    return () => window.removeEventListener('svarakshiya:post-created', handler);
  }, [channel?.id]);

  const sidebarProps = {
    view,
    activeChannel: channel?.id ?? null,
    unread,
    messagesUnread: computedMessagesUnread,
    supportUnread: computedSupportUnread,
    onSelectFeed: () => {
      setView('feed');
      setChannel(null);
      setDrawer(false);
    },
    onSelectMessages: () => {
      setView('messages');
      setDrawer(false);
    },
    onSelectSupport: () => {
      setView('support');
      setDrawer(false);
    },
    onSelectChannel: (c: Channel) => {
      setView('feed');
      setChannel(c);
      setUnread((u) => ({ ...u, [c.id]: 0 }));
      setDrawer(false);
    },
    onOpenCreatePost: () => {
      setDrawer(false);
      setCreateOpen(true);
    },
  };

  return (
    <div className="flex">
      <aside
        className={`sticky top-[68px] hidden h-[calc(100vh-68px)] shrink-0 border-r border-border bg-card transition-[width] duration-200 md:block ${collapsed ? 'w-16' : 'w-[264px]'}`}
      >
        <CommunitySidebar
          {...sidebarProps}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((c) => !c)}
        />
      </aside>

      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" className="w-[280px] bg-card p-0">
          <SheetTitle className="sr-only">Community navigation</SheetTitle>
          <CommunitySidebar {...sidebarProps} collapsed={false} />
        </SheetContent>
      </Sheet>

      <main className="min-w-0 flex-1">
        <div className="flex items-center gap-2 border-b border-border bg-card px-4 py-2 md:hidden">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold"
          >
            <PanelLeft className="size-4" /> Channels
          </button>
        </div>
        {view === 'messages' || view === 'support' ? (
          <Inbox
            mode={view}
            onUnreadChange={onUnreadChange}
            initialThreadId={initialThreadId}
            onConsumeInitialThread={onConsumeInitialThread}
          />
        ) : (
          <Feed channel={channel} onBack={() => setChannel(null)} />
        )}
      </main>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="w-[94vw] max-w-2xl rounded-xl p-5">
          <DialogHeader>
            <DialogTitle>Create Post</DialogTitle>
          </DialogHeader>
          <PostComposer
            groups={channelGroups}
            activeChannel={null}
            onSuccess={() => setCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
