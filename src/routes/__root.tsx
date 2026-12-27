import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import {
  Link,
  Navigate,
  Outlet,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { AuthSplitFrame } from '@/components/auth/AuthCard';
import { CourseDialogs } from '@/components/courses/CourseDialogs';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { UIProvider } from '@/components/layout/ui-context';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ConfirmDialogHost } from '@/components/ui/confirm-dialog';
import { Toaster } from '@/components/ui/sonner';
import { isLovableMode } from '@/config/env';
import { useAuthSession } from '@/hooks/useAuth';
import { useCommunityLive } from '@/hooks/useCommunity';
import type { SessionEndReason } from '@/lib/api-client';
import { SESSION_REVOKED_EVENT, setAuthSession } from '@/lib/auth-session';

function UnauthorizedComponent() {
  return (
    <div className="flex flex-1 items-center justify-center bg-background px-4 py-16">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">401</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Unauthorized</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You don&apos;t have permission to access this page with your current role.
        </p>
        <div className="mt-6">
          <Link
            to="/courses"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go to Courses
          </Link>
        </div>
      </div>
    </div>
  );
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/courses"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn&apos;t load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              void router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const AUTH_ROUTES = new Set(['/login', '/signup']);
const PUBLIC_ROUTES = new Set(['/terms', '/privacy']);

const PAGE_PERMISSIONS: Record<string, string> = {
  '/courses': 'courses:read',
  '/community': 'community:read',
  '/support': 'community:read',
  '/workshops': 'courses:read',
};

function getRequiredPermission(pathname: string): string | undefined {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin:access';
  if (pathname.startsWith('/courses/')) return 'courses:read';
  return PAGE_PERMISSIONS[pathname];
}

function ProtectedLayout({ pathname }: { pathname: string }) {
  const session = useAuthSession();

  useCommunityLive((channelIds) => {
    window.dispatchEvent(new CustomEvent('svarakshiya:post-created', { detail: channelIds }));
  });

  if (!isLovableMode && !session) {
    return <Navigate to="/login" replace />;
  }

  const requiredPermission = getRequiredPermission(pathname);
  const isAuthorized =
    isLovableMode ||
    !requiredPermission ||
    Boolean(session?.user.permissions?.includes(requiredPermission));

  const isPlayerRoute = /^\/courses\/[^/]+\/learn\/?$/.test(pathname);

  return (
    <div className="flex min-h-screen flex-col">
      {!isPlayerRoute && <SiteHeader />}
      {isAuthorized ? <Outlet /> : <UnauthorizedComponent />}
      {!isPlayerRoute && <CourseDialogs />}
    </div>
  );
}

function GuestLayout() {
  const session = useAuthSession();

  if (!isLovableMode && session) {
    return <Navigate to="/courses" replace />;
  }

  return (
    <AuthSplitFrame>
      <Outlet />
    </AuthSplitFrame>
  );
}

/**
 * Shown when the server ends a session. The heading follows the reason, because
 * a session that merely ran out of time is not someone signing in elsewhere,
 * and saying so alarms people who have simply been away for a week.
 */
function SessionRevokedDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<SessionEndReason>('expired');
  const [message, setMessage] = useState('Your session has ended. Please sign in again.');

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string; reason?: SessionEndReason }>).detail;
      setReason(detail?.reason ?? 'expired');
      setMessage(
        detail?.message ??
          (detail?.reason === 'revoked'
            ? 'You have been signed out because this account signed in on another device.'
            : 'Your session has expired. Please sign in again.'),
      );
      setOpen(true);
    };
    window.addEventListener(SESSION_REVOKED_EVENT, handler);
    return () => window.removeEventListener(SESSION_REVOKED_EVENT, handler);
  }, []);

  const handleConfirm = () => {
    setOpen(false);
    setAuthSession(null);
    void router.navigate({ to: '/login', replace: true });
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {reason === 'revoked' ? 'Signed out on this device' : 'Session expired'}
          </AlertDialogTitle>
          <AlertDialogDescription>{message}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={handleConfirm}>Go to Log in</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAuthRoute = AUTH_ROUTES.has(pathname);
  const isPublicRoute = PUBLIC_ROUTES.has(pathname);

  return (
    <QueryClientProvider client={queryClient}>
      <UIProvider>
        {isAuthRoute ? (
          <GuestLayout />
        ) : isPublicRoute ? (
          <Outlet />
        ) : (
          <ProtectedLayout pathname={pathname} />
        )}
        <SessionRevokedDialog />
        <ConfirmDialogHost />
        <Toaster position="bottom-left" />
      </UIProvider>
    </QueryClientProvider>
  );
}
