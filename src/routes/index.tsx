import { createFileRoute, redirect } from '@tanstack/react-router';
import { isLovableMode } from '@/config/env';
import { getAuthSession } from '@/lib/auth-session';

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    if (isLovableMode || getAuthSession()) {
      throw redirect({ to: '/courses' });
    }
    throw redirect({ to: '/login' });
  },
  component: () => null,
});
