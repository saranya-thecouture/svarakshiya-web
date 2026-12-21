import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { Bell, BookOpen, ChevronDown, Headset, Menu, ShieldCheck, Users } from 'lucide-react';
import { useState, type ComponentType } from 'react';
import { isLovableMode } from '@/config/env';
import { useAuthSession, useLogout } from '@/hooks/useAuth';
import { useFeatureFlag } from '@/hooks/useAppConfig';
import { BRAND_NAME } from '@/config/brand';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/hooks/useNotifications';
import { useMyProfile } from '@/hooks/useProfile';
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

type NavItem = {
  label: string;
  icon: ComponentType<{ className?: string }>;
  to: '/courses' | '/community' | '/support' | '/admin';
  requiresAdmin?: boolean;
};

const NAV: NavItem[] = [
  { label: 'Courses', icon: BookOpen, to: '/courses' },
  { label: 'Community', icon: Users, to: '/community' },
  { label: 'Support', icon: Headset, to: '/support' },
  { label: 'Admin', icon: ShieldCheck, to: '/admin', requiresAdmin: true },
];

function NavTabs({
  vertical = false,
  onNavigate,
}: {
  vertical?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const session = useAuthSession();
  const supportEnabled = useFeatureFlag('support_chat_enabled', true);
  const isAdmin = Boolean(session?.user.permissions?.includes('admin:access'));
  const visibleNav = NAV.filter(
    (item) => (!item.requiresAdmin || isAdmin) && (item.to !== '/support' || supportEnabled),
  );
  const base = vertical
    ? 'flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-bold uppercase tracking-wide'
    : 'relative flex h-[68px] flex-col items-center justify-center gap-1 px-3 text-[11px] font-bold uppercase tracking-wide transition-colors';
  return (
    <nav aria-label="Main" className={vertical ? 'flex flex-col gap-1' : 'flex items-stretch'}>
      {visibleNav.map((item) => {
        const Icon = item.icon;
        const active =
          item.to === '/admin'
            ? pathname === '/admin' || pathname.startsWith('/admin/')
            : pathname === item.to;
        const cls = `${base} ${active ? (vertical ? 'bg-tint text-brand' : 'text-brand') : 'text-muted-foreground hover:text-foreground'}`;
        return (
          <Link key={item.label} to={item.to} className={cls} onClick={onNavigate}>
            <Icon className="size-5" />
            <span>{item.label}</span>
            {active && !vertical && (
              <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t bg-brand" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function SiteHeader() {
  const [notifOpen, setNotifOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const navigate = useNavigate();
  const session = useAuthSession();
  const logout = useLogout();
  const { data: profileData } = useMyProfile();
  const { data: notifData } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const unread = notifData.unreadCount;
  const alerts = notifData.notifications;

  const completionPercent = Math.max(0, Math.min(100, profileData?.profile.completionPercent ?? 0));
  const ringSize = 38;
  const ringStroke = 2.5;
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - completionPercent / 100);

  const user = session?.user;
  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ')
    : isLovableMode
      ? 'Priya R. [Demo]'
      : 'Guest';
  const initials = user
    ? `${user.firstName[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'U'
    : isLovableMode
      ? 'PR'
      : 'G';
  const roleLabel =
    user?.roles[0]?.name ?? (isLovableMode ? 'Boutique Owner [Demo]' : 'Not signed in');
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
          <Link to="/courses" aria-label={`${BRAND_NAME} home`}>
            <Brand />
          </Link>
        </div>

        <div className="hidden md:block">
          <NavTabs />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Popover open={notifOpen} onOpenChange={setNotifOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Notifications"
                className="relative rounded-full p-2 text-foreground hover:bg-surface-2"
              >
                <Bell className="size-5" />
                {unread > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground tabular-nums">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="text-sm font-bold">Notifications</span>
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllRead.mutate()}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {alerts.length === 0 ? (
                  <li className="px-4 py-6 text-center text-xs text-muted-foreground">
                    You&apos;re all caught up!
                  </li>
                ) : (
                  alerts.map((a) => (
                    <li key={a.id} className="border-b border-dashed border-border last:border-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (!a.isRead) markRead.mutate(a.id);
                          setNotifOpen(false);
                          if (a.linkPath) {
                            void navigate({ href: a.linkPath });
                          }
                        }}
                        className="flex w-full gap-3 px-4 py-3 text-left text-sm transition hover:bg-surface-2"
                      >
                        <span
                          className={`mt-1.5 size-2 shrink-0 rounded-full ${a.isRead ? 'bg-muted-foreground/30' : 'bg-brand'}`}
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-xs ${a.isRead ? 'text-muted-foreground' : 'font-semibold text-foreground'}`}
                          >
                            {a.title}
                          </span>
                          {a.body && (
                            <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                              {a.body}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  ))
                )}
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
                <span
                  className="relative flex items-center justify-center"
                  style={{ width: ringSize, height: ringSize }}
                  title={
                    session || isLovableMode ? `Profile ${completionPercent}% complete` : undefined
                  }
                >
                  {(session || isLovableMode) && (
                    <svg
                      width={ringSize}
                      height={ringSize}
                      viewBox={`0 0 ${ringSize} ${ringSize}`}
                      className="absolute inset-0 -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx={ringSize / 2}
                        cy={ringSize / 2}
                        r={ringRadius}
                        fill="none"
                        strokeWidth={ringStroke}
                        className="stroke-surface-2"
                      />
                      <circle
                        cx={ringSize / 2}
                        cy={ringSize / 2}
                        r={ringRadius}
                        fill="none"
                        strokeWidth={ringStroke}
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                        className={`transition-all duration-500 ${
                          completionPercent >= 100 ? 'stroke-success' : 'stroke-brand'
                        }`}
                      />
                    </svg>
                  )}
                  <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-tint text-xs font-bold text-brand">
                    {session?.user.avatarUrl && failedAvatarUrl !== session.user.avatarUrl ? (
                      <img
                        src={session.user.avatarUrl}
                        alt={displayName}
                        onError={() => setFailedAvatarUrl(session.user.avatarUrl ?? null)}
                        className="size-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                </span>
                <span className="hidden text-sm font-semibold lg:inline">{displayName}</span>
                <ChevronDown className="hidden size-4 text-muted-foreground lg:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel>
                <div className="font-bold">{displayName}</div>
                <div className="text-xs font-normal text-muted-foreground">{roleLabel}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {session || isLovableMode ? (
                <DropdownMenuItem asChild>
                  <Link to="/account" className="flex items-center justify-between">
                    <span>My Account</span>
                    {completionPercent < 100 && (
                      <span className="rounded-full bg-tint px-2 py-0.5 text-[10px] font-bold text-brand tabular-nums">
                        {completionPercent}%
                      </span>
                    )}
                  </Link>
                </DropdownMenuItem>
              ) : null}
              <ThemeLabel />
              <DropdownMenuSeparator />
              {session ? (
                <DropdownMenuItem
                  onClick={() =>
                    logout.mutate(
                      { refreshToken: session.refreshToken },
                      { onSettled: () => void navigate({ to: '/login', replace: true }) },
                    )
                  }
                >
                  Log out
                </DropdownMenuItem>
              ) : (
                <>
                  <DropdownMenuItem asChild>
                    <Link to="/login">Log in</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/signup">Create account</Link>
                  </DropdownMenuItem>
                </>
              )}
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
