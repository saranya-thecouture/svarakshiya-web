import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { AuthCard, AuthDivider, AuthShell, FieldError } from '@/components/auth/AuthCard';
import { AuthField } from '@/components/auth/fields';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { isLovableMode } from '@/config/env';
import { useGoogleLogin, useRegister } from '@/hooks/useAuth';

export const Route = createFileRoute('/signup')({
  head: () => ({ meta: [{ title: 'Create account | Svarakshiya Fashion Academy' }] }),
  component: SignupPage,
});

const schema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first name').max(50),
  lastName: z.string().trim().max(50).optional(),
  username: z
    .string()
    .trim()
    .min(3, 'At least 3 characters')
    .max(30)
    .regex(/^[a-zA-Z0-9_.]+$/, 'Use letters, numbers, dots or underscores'),
  email: z.string().trim().email('Enter a valid email').max(255),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ]{10,15}$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('')),
  password: z.string().min(8, 'At least 8 characters').max(128),
  terms: z.literal(true, { error: 'Please accept the terms to continue' }),
});

type Form = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  terms: boolean;
};
type Errors = Partial<Record<keyof Form, string>>;

function SignupPage() {
  const navigate = useNavigate();
  const register = useRegister();
  const google = useGoogleLogin();
  const [form, setForm] = useState<Form>({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    terms: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const set = (k: keyof Form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const f = parsed.error.flatten().fieldErrors as Record<string, string[] | undefined>;
      setErrors(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v?.[0]])) as Errors);
      return;
    }
    setErrors({});
    const { lastName, phone, email, username, password, firstName } = parsed.data;
    register.mutate(
      {
        email,
        username,
        password,
        firstName,
        lastName: lastName || undefined,
        phone: phone || undefined,
      },
      {
        onSuccess: (res) => {
          toast.success(`Welcome to Svarakshiya, ${res.user.firstName}!`);
          void navigate({ to: '/' });
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const onGoogle = () => {
    if (!isLovableMode) {
      toast.error('Google sign-in is not set up yet.');
      return;
    }
    google.mutate(
      { idToken: 'mock-google-id-token' },
      {
        onSuccess: () => {
          toast.success('Signed up with Google');
          void navigate({ to: '/' });
        },
      },
    );
  };

  return (
    <AuthShell>
      <AuthCard
        title="Welcome! First things first…"
        subtitle="Create your account. You can always change these details later."
        footer={
          <>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand hover:underline">
              Log in
            </Link>
          </>
        }
      >
        <GoogleButton onClick={onGoogle} loading={google.isPending} />
        <AuthDivider />
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <AuthField
              id="firstName"
              label="First Name"
              autoComplete="given-name"
              value={form.firstName}
              error={errors.firstName}
              onChange={set('firstName')}
            />
            <AuthField
              id="lastName"
              label="Last Name"
              optional
              autoComplete="family-name"
              value={form.lastName}
              error={errors.lastName}
              onChange={set('lastName')}
            />
          </div>
          <AuthField
            id="username"
            label="Username"
            autoComplete="username"
            placeholder="e.g. priya_stitches"
            value={form.username}
            error={errors.username}
            onChange={set('username')}
          />
          <AuthField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            error={errors.email}
            onChange={set('email')}
          />
          <AuthField
            id="phone"
            label="Phone"
            optional
            type="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            value={form.phone}
            error={errors.phone}
            onChange={set('phone')}
          />
          <AuthField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            error={errors.password}
            onChange={set('password')}
          />
          <div>
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="terms"
                checked={form.terms}
                onCheckedChange={(v) => setForm({ ...form, terms: v === true })}
                aria-invalid={!!errors.terms}
                className="mt-0.5"
              />
              <label htmlFor="terms" className="text-sm leading-snug text-muted-foreground">
                I have read and agree to the{' '}
                <span className="font-medium text-brand">Terms of Service</span> and{' '}
                <span className="font-medium text-brand">Privacy Policy</span>.
              </label>
            </div>
            <FieldError message={errors.terms} />
          </div>
          <Button type="submit" className="h-11 w-full rounded-lg" disabled={register.isPending}>
            {register.isPending && <Loader2 className="animate-spin" />}
            Create account
          </Button>
        </form>
      </AuthCard>
    </AuthShell>
  );
}
