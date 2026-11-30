export function Emblem({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" className="fill-primary" />
      <path
        d="M26 12.5c-1.6-1.4-3.7-2-5.9-2-3.6 0-6.1 1.9-6.1 4.7 0 6 12.4 3.6 12.4 9.6 0 3-2.8 4.9-6.5 4.9-2.6 0-4.9-.9-6.5-2.6"
        fill="none"
        className="stroke-primary-foreground"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M29 9 11 31"
        className="stroke-brass"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="2 2.4"
      />
      <circle cx="29.4" cy="8.6" r="1.6" fill="none" className="stroke-brass" strokeWidth="1.2" />
    </svg>
  );
}

export function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Emblem />
      <div className="min-w-0 leading-none">
        <div className="truncate text-[17px] font-bold tracking-tight">Svarakshiya</div>
        <div className="mt-1 truncate text-[9.5px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          Fashion Academy
        </div>
      </div>
    </div>
  );
}
