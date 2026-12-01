import { BookOpen, Trophy } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLeaderboard } from '@/hooks/useCommunity';

export function ContinueStrip() {
  return (
    <section className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-tint text-brand">
        <BookOpen className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Continue learning
        </p>
        <p className="truncate text-sm font-bold">
          Princess Cut &amp; Katori Blouse Drafting [Demo]
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full w-[45%] rounded-full bg-success" />
          </div>
          <span className="text-xs font-bold tabular-nums text-success">45%</span>
        </div>
      </div>
      <Link
        to="/"
        className="inline-flex h-9 shrink-0 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
      >
        Continue
      </Link>
    </section>
  );
}

export function Leaderboard() {
  const { data: LEADERBOARD } = useLeaderboard();
  const periods = Object.keys(LEADERBOARD) as (keyof typeof LEADERBOARD)[];
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <Trophy className="size-4 text-brass" />
        <h2 className="text-sm font-bold">Community Leaderboard [Demo]</h2>
      </div>
      <Tabs defaultValue="All Time">
        <TabsList className="bg-surface-2">
          {periods.map((p) => (
            <TabsTrigger key={p} value={p} className="text-xs">
              {p}
            </TabsTrigger>
          ))}
        </TabsList>
        {periods.map((p) => (
          <TabsContent key={p} value={p}>
            <ol>
              {LEADERBOARD[p].map((r, i) => (
                <li
                  key={r.name}
                  className="flex items-center gap-3 border-b border-dashed border-border py-2.5 last:border-0"
                >
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${i === 0 ? 'bg-brass text-brass-foreground' : 'bg-surface-2'}`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{r.name}</span>
                    <span className="text-xs text-muted-foreground">{r.role}</span>
                  </span>
                  <span className="text-sm font-bold tabular-nums">
                    {r.points.toLocaleString('en-IN')}
                  </span>
                  <span className="hidden text-[10px] text-muted-foreground sm:inline">
                    Atelier Points
                  </span>
                </li>
              ))}
            </ol>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
