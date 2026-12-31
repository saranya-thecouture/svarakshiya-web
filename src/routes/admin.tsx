import { Link, Outlet, createFileRoute, useRouterState } from '@tanstack/react-router';
import { BookOpen, ShieldCheck, Sliders, Ticket, UserCog, Users } from 'lucide-react';

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ title: 'Admin Studio — Svarakshiya Institute of Fashion Technology' }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const tabs = [
    { label: 'Courses & Lessons', to: '/admin/courses' as const, icon: BookOpen },
    { label: 'Community & Policies', to: '/admin/community' as const, icon: Users },
    { label: 'Users & Roles', to: '/admin/users' as const, icon: UserCog },
    { label: 'Workshops & Leads', to: '/admin/workshops' as const, icon: Ticket },
    { label: 'Config & Templates', to: '/admin/config' as const, icon: Sliders },
  ];

  return (
    <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-tint text-brand">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-foreground">Admin Studio</h1>
            <p className="text-xs text-muted-foreground">
              Manage academy courses, community channels &amp; policies, and user roles &amp;
              permissions.
            </p>
          </div>
        </div>

        <nav aria-label="Admin sections" className="flex gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.to || pathname.startsWith(`${tab.to}/`);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-brand bg-brand text-white'
                    : 'border-border bg-card text-foreground hover:bg-surface-2'
                }`}
              >
                <Icon className="size-4" />
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <Outlet />
    </main>
  );
}
