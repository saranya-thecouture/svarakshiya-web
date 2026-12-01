import { Link, useRouterState } from '@tanstack/react-router';
import { Bell, BookOpen, LifeBuoy, Menu, Users, Video, ChevronDown } from 'lucide-react';
import { useState, type ComponentType } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Brand } from './Brand';
import { ThemeToggle } from './ThemeToggle';
import { useUI } from './ui-context';

const ALERTS = [
  'Zoom link for 10 Dec Kurti Masterclass will be sent to your registered email',
  '5 Special Bonuses (₹6,995 value) unlock right after live attendance',
  'New in Princess Cut & Katori Blouse Drafting: 4 armhole curve templates [Demo]',
];

type NavItem = { label: string; icon: ComponentType<{ className?: string }> } & (
  { to: '/' | '/community' | '/workshops' } | { action: 'help' }
);

const NAV: NavItem[] = [
  { label: 'Courses', icon: BookOpen, to: '/' },
  { label: 'Community', icon: Users, to: '/community' },
  { label: 'Live Workshops', icon: Video, to: '/workshops' },
  { label: 'Help Desk', icon: LifeBuoy, action: 'help' },
];

function NavTabs({
  vertical = false,
  onNavigate,
}: {
  vertical?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { setSupportOpen } = useUI();
  const base = vertical
    ? 'flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-bold uppercase tracking-wide'
    : 'relative flex h-[68px] flex-col items-center justify-center gap-1 px-3 text-[11px] font-bold uppercase tracking-wide transition-colors';
  return (
    <nav aria-label="Main" className={vertical ? 'flex flex-col gap-1' : 'flex items-stretch'}>
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = 'to' in item && pathname === item.to;
        const cls = `${base} ${active ? (vertical ? 'bg-tint text-brand' : 'text-brand') : 'text-muted-foreground hover:text-foreground'}`;
        const inner = (
          <>
            <Icon className={vertical ? 'size-5' : 'size-5'} />
            <span>{item.label}</span>
            {active && !vertical && (
              <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t bg-brand" />
            )}
          </>
        );
        if ('to' in item) {
          return (
            <Link key={item.label} to={item.to} className={cls} onClick={onNavigate}>
              {inner}
            </Link>
          );
        }
        return (
          <button
            key={item.label}
            type="button"
            className={cls}
            onClick={() => {
              onNavigate?.();
              setSupportOpen(true);
            }}
          >
            {inner}
          </button>
        );
      })}
    </nav>
  );
}

export function SiteHeader() {
  const [unread, setUnread] = useState(3);
  const [drawer, setDrawer] = useState(false);
  return (
    <header className="sticky top-0 z-40 h-[68px] border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Sheet open={drawer} onOpenChange={setDrawer}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="rounded-lg p-2 text-foreground md:hidden"
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-card">
              <SheetHeader>
                <SheetTitle asChild>
                  <div>
                    <Brand />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <div className="px-3">
                <NavTabs vertical onNavigate={() => setDrawer(false)} />
              </div>
            </SheetContent>
          </Sheet>
          <Link to="/" aria-label="Svarakshiya Fashion Academy home">
            <Brand />
          </Link>
        </div>

        <div className="hidden md:block">
          <NavTabs />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Popover onOpenChange={(o) => o && setUnread(0)}>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Notifications"
                className="relative rounded-full p-2 text-foreground hover:bg-surface-2"
              >
                <Bell className="size-5" />
                {unread > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground tabular-nums">
                    {unread}
                  </span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <div className="border-b border-border px-4 py-3 text-sm font-bold">
                Notifications
              </div>
              <ul>
                {ALERTS.map((a) => (
                  <li
                    key={a}
                    className="flex gap-3 border-b border-dashed border-border px-4 py-3 text-sm last:border-0"
                  >
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Profile menu"
                className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-surface-2"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-tint text-xs font-bold text-brand">
                  PR
                </span>
                <span className="hidden text-sm font-semibold lg:inline">Priya R. [Demo]</span>
                <ChevronDown className="hidden size-4 text-muted-foreground lg:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel>
                <div className="font-bold">Priya R. [Demo]</div>
                <div className="text-xs font-normal text-muted-foreground">
                  Boutique Owner [Demo]
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <ThemeLabel />
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/login">Log in</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/signup">Create account</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

function ThemeLabel() {
  // Mounted only while the menu is open, so it reads the current theme.
  const dark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  return (
    <DropdownMenuItem disabled>
      Theme: {dark ? 'Evening Velvet (Dark)' : 'Atelier Muslin (Light)'}
    </DropdownMenuItem>
  );
}
