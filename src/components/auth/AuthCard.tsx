import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Ruler, Scissors, Users } from 'lucide-react';
import { Emblem } from '@/components/layout/Brand';
import { ThemeIconButton } from '@/components/layout/ThemeToggle';

const ATELIER_HIGHLIGHTS = [
  {
    icon: Ruler,
    title: 'Structured Pattern Drafting',
    desc: 'Step-by-step sloper, princess-cut, and katori blouse construction.',
  },
  {
    icon: Scissors,
    title: 'Live Atelier Workshops',
    desc: 'Weekend masterclasses with downloadable measurement charts.',
  },
  {
    icon: Users,
    title: 'Couture Community',
    desc: 'Share fittings, ask mentors, and grow alongside boutique owners.',
  },
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="drafting-grid relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-6 sm:py-8">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeIconButton />
      </div>
      {children}
      <p className="mt-6 text-center text-xs text-muted-foreground">
        © 2026 Svarakshiya Fashion Academy. All rights reserved.
      </p>
    </main>
  );
}

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="relative w-full max-w-md">
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl bg-tint"
      />
      <div className="relative rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-10">
        <Link to="/" aria-label="Svarakshiya home" className="inline-flex">
          <Emblem className="size-10" />
        </Link>
        <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        <div className="mt-6 border-t border-dashed pt-6">{children}</div>
        <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
      </div>
    </div>
  );
}

export function AuthDivider({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`${compact ? 'my-3.5' : 'my-5'} flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground`}
    >
      <span className="h-px flex-1 border-t border-dashed" />
      or
      <span className="h-px flex-1 border-t border-dashed" />
    </div>
  );
}

export function AuthSplitFrame({ children }: { children: ReactNode }) {
  return (
    <AuthShell>
      <div className="relative w-full max-w-md lg:max-w-4xl">
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl bg-tint"
        />
        <div className="relative grid overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm lg:min-h-[560px] lg:grid-cols-[0.86fr_1.14fr]">
          <aside className="hidden flex-col justify-between border-r border-dashed bg-surface-2/50 p-8 lg:flex">
            <div>
              <Link
                to="/"
                aria-label="Svarakshiya home"
                className="inline-flex items-center gap-2.5"
              >
                <Emblem className="size-10" />
                <div className="leading-tight">
                  <div className="text-sm font-bold tracking-tight text-foreground">
                    Svarakshiya
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Fashion Academy
                  </div>
                </div>
              </Link>
              <div className="mt-8">
                <h2 className="text-xl font-bold leading-snug tracking-tight text-foreground">
                  Master bespoke pattern-making &amp; couture tailoring.
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Join thousands of designers learning traditional &amp; modern garment drafting.
                </p>
                <ul className="mt-6 space-y-4">
                  {ATELIER_HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
                    <li key={title} className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-tint text-brand">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{title}</div>
                        <div className="text-xs leading-relaxed text-muted-foreground">{desc}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="border-t border-dashed pt-4 text-xs italic text-muted-foreground">
              Precision patterns, timeless silhouettes.
            </p>
          </aside>
          <div className="flex flex-col justify-center overflow-hidden p-6 sm:p-8">{children}</div>
        </div>
      </div>
    </AuthShell>
  );
}

export function AuthPanel({
  title,
  subtitle,
  children,
  footer,
  direction = 'left',
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
  direction?: 'left' | 'right';
}) {
  const slide = direction === 'right' ? 'slide-in-from-right-4' : 'slide-in-from-left-4';
  return (
    <div className={`animate-in fade-in-0 duration-300 ease-out ${slide}`}>
      <Link to="/" aria-label="Svarakshiya home" className="mb-4 inline-flex lg:hidden">
        <Emblem className="size-9" />
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-4 border-t border-dashed pt-4">{children}</div>
      <div className="mt-4 text-center text-sm text-muted-foreground">{footer}</div>
    </div>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-destructive">{message}</p>;
}
