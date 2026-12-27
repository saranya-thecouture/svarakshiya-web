import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Brand } from '@/components/layout/Brand';

export const LEGAL_CONTACT_EMAIL = 'info@svarakshiya.com';

/** Shared frame for the Terms and Privacy pages, readable signed in or out. */
export function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" aria-label="Svarakshiya home" className="inline-flex">
            <Brand full />
          </Link>
          <Link to="/signup" className="text-sm font-medium text-brand hover:underline">
            Back to sign up
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated {updated}</p>
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{intro}</p>
        <div className="mt-10 space-y-8">{children}</div>

        <footer className="mt-14 border-t border-dashed border-border pt-6 text-sm text-muted-foreground">
          Questions about this page? Write to{' '}
          <a
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            className="font-medium text-brand hover:underline"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>
          .
          <div className="mt-4 flex gap-4">
            <Link to="/terms" className="hover:underline">
              Terms of Service
            </Link>
            <Link to="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}

export function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold tracking-tight">{heading}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
