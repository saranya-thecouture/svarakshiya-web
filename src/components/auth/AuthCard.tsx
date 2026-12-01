import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Emblem } from '@/components/layout/Brand';

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="drafting-grid relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-background px-4 py-10 sm:py-14">
      {children}
      <p className="mt-8 text-center text-xs text-muted-foreground">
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

export function AuthDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">
      <span className="h-px flex-1 border-t border-dashed" />
      or
      <span className="h-px flex-1 border-t border-dashed" />
    </div>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-destructive">{message}</p>;
}
