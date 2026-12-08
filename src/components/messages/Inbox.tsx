import { ArrowLeft, Plus, Search, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { isLovableMode } from '@/config/env';
import type { Thread } from '@/data/community';
import {
  useCreateThread,
  useMarkThreadRead,
  useMessageContacts,
  useMessageThreads,
  useOpenSupportThread,
  useSendDirectMessage,
} from '@/hooks/useMessages';
import { useAuthSession } from '@/lib/auth-session';

const FILTERS = ['All', 'Unread', 'Mentors', 'Masterclass'] as const;
const SUPPORT_FILTERS = ['All', 'Unread'] as const;
type Filter = (typeof FILTERS)[number];

function initials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'S'
  );
}

export function Inbox({
  mode = 'messages',
  onUnreadChange,
  initialThreadId,
  onConsumeInitialThread,
}: {
  mode?: 'messages' | 'support';
  onUnreadChange: (n: number) => void;
  initialThreadId?: string | null;
  onConsumeInitialThread?: () => void;
}) {
  const session = useAuthSession();
  const isSupportMode = mode === 'support';
  const isSupportResponder = Boolean(session?.user.permissions?.includes('support:respond'));
  const isSingleSupportChat = isSupportMode && !isSupportResponder;

  const { data: apiThreads } = useMessageThreads();
  const [mockThreads, setMockThreads] = useState<Thread[]>(apiThreads);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [contactQuery, setContactQuery] = useState('');
  const { data: contacts } = useMessageContacts(newChatOpen);
  const createThread = useCreateThread();
  const openSupportThread = useOpenSupportThread();
  const sendDirectMessage = useSendDirectMessage();
  const markThreadRead = useMarkThreadRead();
  const supportInitRef = useRef(false);

  const allThreads = isLovableMode ? mockThreads : apiThreads;
  const threads = allThreads.filter((t) =>
    isSupportMode ? t.kind === 'support' : t.kind !== 'support',
  );
  const [activeId, setActiveId] = useState<string | null>(initialThreadId ?? null);
  const [filter, setFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const active = threads.find((t) => t.id === activeId) ?? null;

  useEffect(() => {
    if (!isSupportMode) {
      supportInitRef.current = false;
    }
    setFilter('All');
    setQuery('');
  }, [isSupportMode]);

  useEffect(() => {
    if (!isSingleSupportChat) return;
    if (threads[0]) {
      if (activeId !== threads[0].id) {
        setActiveId(threads[0].id);
      }
      return;
    }
    if (!isLovableMode && !supportInitRef.current) {
      supportInitRef.current = true;
      openSupportThread.mutate(undefined, {
        onSuccess: (thread) => setActiveId(thread.id),
      });
    }
  }, [isSingleSupportChat, threads, activeId, openSupportThread]);

  useEffect(() => {
    if (initialThreadId && threads.some((t) => t.id === initialThreadId)) {
      setActiveId(initialThreadId);
      onConsumeInitialThread?.();
    }
  }, [initialThreadId, threads, onConsumeInitialThread]);

  useEffect(() => {
    onUnreadChange(threads.filter((t) => t.unread > 0).length);
  }, [threads, onUnreadChange]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [active?.messages.length, activeId]);

  useEffect(() => {
    if (!isLovableMode && active && active.unread > 0 && !markThreadRead.isPending) {
      markThreadRead.mutate(active.id);
    }
  }, [active, markThreadRead]);

  const visible = threads.filter((t) => {
    if (query && !t.name.toLowerCase().includes(query.toLowerCase())) return false;
    if (filter === 'Unread') return t.unread > 0;
    if (filter === 'Mentors') return t.kind === 'mentor';
    if (filter === 'Masterclass') return !!t.masterclass;
    return true;
  });

  const open = (id: string) => {
    setActiveId(id);
    if (isLovableMode) {
      setMockThreads((ts) => ts.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
      return;
    }
    const target = threads.find((t) => t.id === id);
    if (target && target.unread > 0) {
      markThreadRead.mutate(id);
    }
  };

  const send = async () => {
    const text = draft.trim();
    if (!text || !active) return;

    if (isLovableMode) {
      const time = new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
      setMockThreads((ts) =>
        ts.map((t) =>
          t.id === active.id
            ? {
                ...t,
                time,
                messages: [...t.messages, { id: `${Date.now()}`, from: 'me', text, time }],
              }
            : t,
        ),
      );
      setDraft('');
      return;
    }

    try {
      await sendDirectMessage.mutateAsync({ threadId: active.id, body: text });
      setDraft('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send message');
    }
  };

  const startConversation = async (contactId: string) => {
    if (isLovableMode) {
      toast('New messages coming soon [Demo]');
      setNewChatOpen(false);
      return;
    }

    try {
      const thread = await createThread.mutateAsync(contactId);
      setNewChatOpen(false);
      setContactQuery('');
      setActiveId(thread.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to start conversation');
    }
  };

  const filteredContacts = contacts.filter(
    (c) =>
      !contactQuery.trim() ||
      c.name.toLowerCase().includes(contactQuery.toLowerCase()) ||
      c.username.toLowerCase().includes(contactQuery.toLowerCase()),
  );

  const visibleFilters = isSupportMode ? SUPPORT_FILTERS : FILTERS;

  return (
    <div className="flex h-[calc(100vh-68px)] min-h-0">
      {!isSingleSupportChat && (
        <aside
          className={`w-full shrink-0 flex-col border-r border-border bg-card md:flex md:w-80 ${active ? 'hidden' : 'flex'}`}
        >
          <div className="flex items-center justify-between p-4 pb-3">
            <h1 className="text-lg font-bold">{isSupportMode ? 'Support' : 'Messages'}</h1>
            {!isSupportMode && (
              <button
                type="button"
                aria-label="New message"
                onClick={() => setNewChatOpen(true)}
                className="flex size-8 items-center justify-center rounded-full bg-surface-2 hover:bg-tint hover:text-brand"
              >
                <Plus className="size-4" />
              </button>
            )}
          </div>
          <div className="px-4">
            <label className="flex h-10 items-center gap-2 rounded-lg bg-surface-2 px-3">
              <Search className="size-4 text-muted-foreground" />
              <input
                aria-label="Search conversations"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isSupportMode ? 'Search support requests...' : 'Search mentors or learners...'
                }
                className="w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
              />
            </label>
            <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto pb-3">
              {visibleFilters.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={`h-8 shrink-0 rounded-full border px-3 text-xs ${filter === f ? 'border-brand bg-tint font-bold text-brand' : 'border-border bg-surface-2 font-medium'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto border-t border-border">
            {visible.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => open(t.id)}
                  className={`flex w-full gap-3 border-b border-border px-4 py-3 text-left ${t.id === activeId ? 'bg-tint' : 'hover:bg-surface-2'}`}
                >
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${t.kind === 'mentor' ? 'bg-primary text-primary-foreground' : 'bg-surface-2 text-brand'}`}
                  >
                    {initials(t.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold">{t.name}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                        {t.time}
                      </span>
                    </span>
                    <span className="text-[11px] text-muted-foreground">{t.role}</span>
                    <span className="flex items-center gap-2">
                      <span
                        className={`truncate text-xs ${t.unread ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}
                      >
                        {t.messages.at(-1)?.text ?? 'No messages yet'}
                      </span>
                      {t.unread > 0 && (
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground tabular-nums">
                          {t.unread}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
            {visible.length === 0 && (
              <li className="p-6 text-center text-sm text-muted-foreground">
                {isSupportMode
                  ? 'No support requests yet.'
                  : 'No conversations yet. Click + to start one.'}
              </li>
            )}
          </ul>
        </aside>
      )}

      <section className={`min-w-0 flex-1 flex-col ${active ? 'flex' : 'hidden md:flex'}`}>
        {active ? (
          <>
            <header className="flex items-center gap-3 border-b border-border bg-card px-4 py-3">
              {!isSingleSupportChat && (
                <button
                  type="button"
                  aria-label="Back to conversations"
                  onClick={() => setActiveId(null)}
                  className="rounded-lg p-1.5 hover:bg-surface-2 md:hidden"
                >
                  <ArrowLeft className="size-5" />
                </button>
              )}
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tint text-sm font-bold text-brand">
                {initials(active.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-bold">{active.name}</p>
                <span className="rounded-full bg-success/12 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-success">
                  {active.role}
                </span>
              </div>
            </header>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
              {active.messages.length === 0 && isSupportMode && (
                <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
                  Need help? Send a message and our support team will reply here.
                </div>
              )}
              {active.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${m.from === 'me' ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm border border-border bg-card'}`}
                  >
                    {(m.author ||
                      (active.kind === 'support' && m.from === 'them' && m.senderName)) && (
                      <p className="mb-0.5 flex items-center gap-1.5 text-xs font-bold text-brand">
                        <span>{m.author ?? m.senderName}</span>
                        {m.isSupport && (
                          <span className="rounded-full bg-success/12 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-success">
                            Support
                          </span>
                        )}
                      </p>
                    )}
                    <p>{m.text}</p>
                    <p
                      className={`mt-1 text-right text-[10px] tabular-nums ${m.from === 'me' ? 'opacity-75' : 'text-muted-foreground'}`}
                    >
                      {m.time}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <form
              className="flex items-center gap-2 border-t border-border bg-card p-3"
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <input
                aria-label="Type a message"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type a message..."
                className="h-11 min-w-0 flex-1 rounded-lg bg-surface-2 px-4 text-sm outline-hidden placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
              />
              <button
                type="submit"
                disabled={sendDirectMessage.isPending}
                aria-label="Send message"
                className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
              >
                <Send className="size-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-muted-foreground">
            Select a conversation to start chatting.
          </div>
        )}
      </section>

      <Dialog open={newChatOpen} onOpenChange={setNewChatOpen}>
        <DialogContent className="w-[92vw] max-w-md rounded-xl p-5">
          <DialogHeader>
            <DialogTitle>New Message</DialogTitle>
          </DialogHeader>
          <label className="flex h-10 items-center gap-2 rounded-lg bg-surface-2 px-3">
            <Search className="size-4 text-muted-foreground" />
            <input
              value={contactQuery}
              onChange={(e) => setContactQuery(e.target.value)}
              placeholder="Search mentors or learners..."
              className="w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
            />
          </label>
          <div className="max-h-72 space-y-1 overflow-y-auto pt-1">
            {filteredContacts.map((c) => (
              <button
                key={c.id}
                type="button"
                disabled={createThread.isPending}
                onClick={() => void startConversation(c.id)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-surface-2"
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${c.kind === 'mentor' ? 'bg-primary text-primary-foreground' : 'bg-tint text-brand'}`}
                >
                  {initials(c.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{c.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{c.headline}</span>
                </span>
              </button>
            ))}
            {filteredContacts.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">No matching users.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
