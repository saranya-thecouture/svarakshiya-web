import { BRAND_SHORT_NAME, BRAND_TAGLINE } from '@/config/brand';

export function Brand() {
  return (
    <div className="flex min-w-0 items-center">
      <div className="min-w-0 leading-none">
        <div className="truncate text-[17px] font-bold tracking-tight">{BRAND_SHORT_NAME}</div>
        <div className="mt-1 truncate text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {BRAND_TAGLINE}
        </div>
      </div>
    </div>
  );
}
