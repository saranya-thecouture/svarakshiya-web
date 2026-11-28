import { Instagram, Mail, Youtube } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-3 px-5 py-5 text-sm text-muted-foreground md:flex-row">
        <span className="font-semibold text-foreground">Svarakshiya Fashion Academy</span>
        <a href="mailto:info@svarakshiya.com" className="flex items-center gap-1.5 hover:text-brand"><Mail className="size-4" />info@svarakshiya.com</a>
        <div className="flex items-center gap-4">
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-brand"><Instagram className="size-5" /></a>
          <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube" className="hover:text-brand"><Youtube className="size-5" /></a>
          <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-bold tabular-nums text-foreground">100K+ Community</span>
        </div>
      </div>
    </footer>
  );
}
