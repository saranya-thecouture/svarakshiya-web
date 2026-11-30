import { Video } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useMasterclass } from '@/hooks/useWorkshops';
import { useUI } from '@/components/layout/ui-context';

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [
    Math.floor(s / 86400),
    Math.floor((s % 86400) / 3600),
    Math.floor((s % 3600) / 60),
    s % 60,
  ];
}

export function LiveBanner() {
  const { openDialog } = useUI();
  const { data: MASTERCLASS } = useMasterclass();
  // null until mounted: the countdown runs only in the browser to avoid a hydration mismatch.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const target = new Date(MASTERCLASS.startsAt).getTime();
  const values = now === null ? null : parts(target - now);
  const labels = ['Days', 'Hrs', 'Mins', 'Secs'];

  return (
    <section className="overflow-hidden rounded-xl bg-success text-success-foreground drafting-grid-light">
      <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full bg-success-foreground/15 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider tabular-nums">
            <span className="size-2 animate-pulse rounded-full bg-success-foreground" />
            Live Session • {MASTERCLASS.dateLabel}
          </span>
          <h2 className="mt-3 text-xl font-bold leading-snug sm:text-2xl">{MASTERCLASS.title}</h2>
          <Button
            variant="outline"
            className="mt-4 rounded-lg border-success-foreground/30 bg-success-foreground text-success hover:bg-success-foreground/90 hover:text-success"
            onClick={() => openDialog('zoom')}
          >
            <Video /> Zoom Access Info
          </Button>
        </div>
        <div className="flex gap-2" aria-label="Time until the masterclass starts">
          {labels.map((l, i) => (
            <div
              key={l}
              className="flex w-16 flex-col items-center rounded-lg bg-success-foreground/12 py-2"
            >
              <span className="text-2xl font-bold tabular-nums">
                {values ? String(values[i] ?? 0).padStart(2, '0') : '--'}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
                {l}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
