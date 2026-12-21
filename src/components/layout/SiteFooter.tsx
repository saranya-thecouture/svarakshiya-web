import { Mail } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-3 px-5 py-5 text-sm text-muted-foreground md:flex-row">
        <span className="font-semibold text-foreground">
          Svarakshiya Institute of Fashion Technology
        </span>
        <a
          href="mailto:info@svarakshiya.com"
          className="flex items-center gap-1.5 hover:text-brand"
        >
          <Mail className="size-4" />
          info@svarakshiya.com
        </a>
        <div className="flex items-center gap-4">
          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="hover:text-brand"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
          </a>
          <a
            href="https://www.youtube.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="YouTube"
            className="hover:text-brand"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
              <path d="m10 15 5-3-5-3v6Z" />
            </svg>
          </a>
          <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-bold tabular-nums text-foreground">
            100K+ Community
          </span>
        </div>
      </div>
    </footer>
  );
}
