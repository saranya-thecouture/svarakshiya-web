import { Link, createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { AuthDivider, AuthPanel } from '@/components/auth/AuthCard';
import { AuthField } from '@/components/auth/fields';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { Button } from '@/components/ui/button';
import { isLovableMode } from '@/config/env';
import { useGoogleLogin, useLogin } from '@/hooks/useAuth';
import { getAuthSession } from '@/lib/auth-session';

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    if (!isLovableMode && getAuthSession()) {
      throw redirect({ to: '/courses' });
    }
  },
  head: () => ({ meta: [{ title: 'Log in | Svarakshiya Institute of Fashion Technology' }] }),
  component: LoginPage,
});

const schema = z.object({
  identifier: z.string().trim().min(1, 'Enter your email or username').max(255),
  password: z.string().min(1, 'Enter your password').max(128),
});

function LoginPage() {
  const navigate = useNavigate();
  const login = useLogin();
  const google = useGoogleLogin();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const f = parsed.error.flatten().fieldErrors;
      setErrors({ identifier: f.identifier?.[0], password: f.password?.[0] });
      return;
    }
    setErrors({});
    login.mutate(parsed.data, {
      onSuccess: (res) => {
        toast.success(`Welcome back, ${res.user.firstName}!`);
        void navigate({ to: '/courses' });
      },
      onError: (err) => toast.error(err.message),
    });
  };

  const handleGoogleToken = (idToken: string) => {
    google.mutate(
      { idToken },
      {
        onSuccess: () => {
          toast.success('Signed in with Google');
          void navigate({ to: '/courses' });
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  return (
    <AuthPanel
      direction="left"
      title="Welcome back"
      subtitle="Log in to continue your pattern-making journey."
      footer={
        <>
          New to Svarakshiya?{' '}
          <Link to="/signup" className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton
        onCredential={handleGoogleToken}
        onMockClick={() => handleGoogleToken('mock-google-id-token')}
        loading={google.isPending}
      />
      <AuthDivider />
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <AuthField
          id="identifier"
          label="Email or Username"
          autoComplete="username"
          placeholder="you@example.com"
          value={form.identifier}
          error={errors.identifier}
          onChange={(e) => setForm({ ...form, identifier: e.target.value })}
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={form.password}
          error={errors.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <Button type="submit" className="h-11 w-full rounded-lg" disabled={login.isPending}>
          {login.isPending && <Loader2 className="animate-spin" />}
          Log in
        </Button>
      </form>
    </AuthPanel>
  );
}
