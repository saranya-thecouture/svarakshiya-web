import { createFileRoute, useRouterState } from '@tanstack/react-router';
import { useCallback, useEffect, useState } from 'react';
import { Inbox } from '@/components/messages/Inbox';

export const Route = createFileRoute('/support')({
  head: () => ({
    meta: [{ title: 'Support — Svarakshiya Institute of Fashion Technology' }],
  }),
  component: SupportPage,
});

function SupportPage() {
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const [initialThreadId, setInitialThreadId] = useState<string | null>(() =>
    new URLSearchParams(searchStr).get('thread'),
  );
  const onUnreadChange = useCallback(() => {}, []);
  const onConsumeInitialThread = useCallback(() => setInitialThreadId(null), []);

  useEffect(() => {
    const threadParam = new URLSearchParams(searchStr).get('thread');
    if (threadParam) setInitialThreadId(threadParam);
  }, [searchStr]);

  return (
    <main className="min-w-0 flex-1">
      <Inbox
        mode="support"
        onUnreadChange={onUnreadChange}
        initialThreadId={initialThreadId}
        onConsumeInitialThread={onConsumeInitialThread}
      />
    </main>
  );
}
