import { Button } from '@/components/ui/button';

export function EmptyState({
  onReset,
  message = 'No matching courses found — try adjusting your filters or search terms.',
  actionLabel = 'Reset all filters',
}: {
  onReset: () => void;
  message?: string;
  actionLabel?: string;
}) {
  return (
    <div className="mx-auto my-8 max-w-lg overflow-hidden rounded-xl border border-dashed border-border bg-card">
      <div className="relative h-36 bg-surface-2 drafting-grid">
        <svg viewBox="0 0 300 140" className="absolute inset-0 size-full" aria-hidden="true">
          <path
            d="M120 20 L100 26 Q94 40 82 46 L86 124 L214 124 L218 46 Q206 40 200 26 L180 20 Q150 44 120 20 Z"
            fill="none"
            className="stroke-brand"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <path d="M150 30 V124" className="stroke-muted-foreground" strokeDasharray="3 4" />
          <text
            x="156"
            y="80"
            fontSize="7"
            fontWeight="700"
            letterSpacing="1.3"
            className="fill-muted-foreground"
          >
            GRAINLINE
          </text>
          <text
            x="12"
            y="132"
            fontSize="7"
            fontWeight="700"
            letterSpacing="1.3"
            className="fill-muted-foreground"
          >
            NOTCH
          </text>
        </svg>
      </div>
      <div className="p-6 text-center">
        <p className="font-semibold">{message}</p>
        <Button onClick={onReset} className="mt-4">
          {actionLabel}
        </Button>
      </div>
    </div>
  );
}
