import { BRAND_NAME, BRAND_SHORT_NAME } from '@/config/brand';

export function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
      <img
        src="/brand-logo.png"
        alt={BRAND_SHORT_NAME}
        className="h-9 w-auto shrink-0 object-contain sm:h-10"
      />
      <span aria-hidden="true" className="hidden h-7 w-px shrink-0 bg-border sm:block" />
      <div className="hidden min-w-0 leading-[1.15] sm:block">
        <div className="truncate text-[10px] font-bold uppercase tracking-[0.08em] text-brand">
          Institute of
        </div>
        <div className="truncate text-[10px] font-bold uppercase tracking-[0.08em] text-brand">
          Fashion Technology
        </div>
        <span className="sr-only">{BRAND_NAME}</span>
      </div>
    </div>
  );
}
