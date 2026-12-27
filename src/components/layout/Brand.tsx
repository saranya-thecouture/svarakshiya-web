import { BRAND_NAME, BRAND_SHORT_NAME } from '@/config/brand';
import { cn } from '@/lib/utils';

/**
 * The lockup: mark, rule, and "Institute of Fashion Technology".
 *
 * In the site header the words are dropped on narrow screens, where the row
 * also has to hold the nav and the account controls. On a page where the
 * lockup is the only branding, pass `full` — there is room, and the mark alone
 * does not say what the place is.
 */
export function Brand({ full = false }: { full?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
      <img
        src="/brand-logo.png"
        alt={BRAND_SHORT_NAME}
        className="h-9 w-auto shrink-0 object-contain sm:h-10"
      />
      <span
        aria-hidden="true"
        className={cn('h-7 w-px shrink-0 bg-border', full ? 'block' : 'hidden sm:block')}
      />
      <div className={cn('min-w-0 leading-[1.15]', full ? 'block' : 'hidden sm:block')}>
        <div className="truncate text-[10px] font-bold tracking-[0.08em] text-brand uppercase">
          Institute of
        </div>
        <div className="truncate text-[10px] font-bold tracking-[0.08em] text-brand uppercase">
          Fashion Technology
        </div>
        <span className="sr-only">{BRAND_NAME}</span>
      </div>
    </div>
  );
}
