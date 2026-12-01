import { ArrowLeft, Plus, Search, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Thread } from '@/data/community';
import { useMessageThreads } from '@/hooks/useMessages';

const FILTERS = ['All', 'Unread', 'Mentors', 'Masterclass'] as const;
type Filter = (typeof FILTERS)[number];

function initials(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function Inbox({ onUnreadChange }: { onUnreadChange: (n: number) => void }) {
  const { data: initialThreads } = useMessageThreads();
  const [threads, setThreads] = useState<Thread[]>(initialThreads);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const active = threads.find((t) => t.id === activeId) ?? null;

  useEffect(() => {
    onUnreadChange(threads.filter((t) => t.unread > 0).length);
  }, [threads, onUnreadChange]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [active?.messages.length, activeId]);

  const visible = threads.filter((t) => {
    if (query && !t.name.toLowerCase().includes(query.toLowerCase())) return false;
    if (filter === 'Unread') return t.unread > 0;
    if (filter === 'Mentors') return t.kind === 'mentor';
    if (filter === 'Masterclass') return !!t.masterclass;
    return true;
  });

  const open = (id: string) => {
    setActiveId(id);
    setThreads((ts) => ts.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
  };

  const send = () => {
    const text = draft.trim();
    if (!text || !active) return;
    const time = new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
    setThreads((ts) =>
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
  };

  return (
    <div className="flex h-[calc(100vh-68px)] min-h-0">
      <aside
        className={`w-full shrink-0 flex-col border-r border-border bg-card md:flex md:w-80 ${active ? 'hidden' : 'flex'}`}
      >
        <div className="flex items-center justify-between p-4 pb-3">
          <h1 className="text-lg font-bold">Messages</h1>
          <button
            type="button"
            aria-label="New message"
            onClick={() => toast('New messages coming soon [Demo]')}
            className="flex size-8 items-center justify-center rounded-full bg-surface-2 hover:bg-tint hover:text-brand"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <div className="px-4">
          <label className="flex h-10 items-center gap-2 rounded-lg bg-surface-2 px-3">
            <Search className="size-4 text-muted-foreground" />
            <input
              aria-label="Search conversations"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search mentors or learners..."
              className="w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
            />
          </label>
          <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto pb-3">
            {FILTERS.map((f) => (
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
                      {t.messages.at(-1)?.text}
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
              No conversations match.
            </li>
          )}
        </ul>
      </aside>

      <section className={`min-w-0 flex-1 flex-col ${active ? 'flex' : 'hidden md:flex'}`}>
        {active ? (
          <>
            <header className="flex items-center gap-3 border-b border-border bg-card px-4 py-3">
              <button
                type="button"
                aria-label="Back to conversations"
                onClick={() => setActiveId(null)}
                className="rounded-lg p-1.5 hover:bg-surface-2 md:hidden"
              >
                <ArrowLeft className="size-5" />
              </button>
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
              {active.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${m.from === 'me' ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm border border-border bg-card'}`}
                  >
                    {m.author && <p className="mb-0.5 text-xs font-bold text-brand">{m.author}</p>}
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
                send();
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
                aria-label="Send message"
                className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover"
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
    </div>
  );
}
