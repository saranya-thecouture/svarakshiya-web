import { Link, createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { AuthDivider, AuthPanel, FieldError } from '@/components/auth/AuthCard';
import { AuthField } from '@/components/auth/fields';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { isLovableMode } from '@/config/env';
import { useGoogleLogin, useRegister, isVerificationRequired } from '@/hooks/useAuth';
import { getAuthSession } from '@/lib/auth-session';
import { PhoneInput, isPhoneComplete } from '@/components/ui/phone-input';
import { VerifyEmailStep } from '@/components/auth/VerifyEmailStep';

export const Route = createFileRoute('/signup')({
  beforeLoad: () => {
    if (!isLovableMode && getAuthSession()) {
      throw redirect({ to: '/courses' });
    }
  },
  head: () => ({
    meta: [{ title: 'Create account | Svarakshiya Institute of Fashion Technology' }],
  }),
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
    .refine(isPhoneComplete, 'Enter a valid number for the country you picked')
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
  // Errors appear on submit, then follow what is typed. Before the first
  // submit nothing is shown, so the form does not scold anyone mid-word.
  const [showErrors, setShowErrors] = useState(false);
  // Set only when the server asks for email confirmation, which swaps the form
  // for the code step without leaving the page.
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const collectErrors = (candidate: Form): Errors => {
    const parsed = schema.safeParse(candidate);
    if (parsed.success) return {};
    const fieldErrors = parsed.error.flatten().fieldErrors as Record<string, string[] | undefined>;
    return Object.fromEntries(Object.entries(fieldErrors).map(([k, v]) => [k, v?.[0]])) as Errors;
  };

  const update = (patch: Partial<Form>) => {
    const next = { ...form, ...patch };
    setForm(next);
    if (showErrors) setErrors(collectErrors(next));
  };

  const set = (k: keyof Form) => (e: { target: { value: string } }) =>
    update({ [k]: e.target.value } as Partial<Form>);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setShowErrors(true);
      setErrors(collectErrors(form));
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
          if (isVerificationRequired(res)) {
            // The account exists but has no session yet; the code decides that.
            setPendingEmail(res.email);
            return;
          }
          toast.success(`Welcome to Svarakshiya, ${res.user.firstName}!`);
          void navigate({ to: '/courses' });
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const handleGoogleToken = (idToken: string) => {
    google.mutate(
      { idToken },
      {
        onSuccess: () => {
          toast.success('Signed up with Google');
          void navigate({ to: '/courses' });
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  if (pendingEmail) {
    return (
      <AuthPanel
        direction="right"
        title="Check your email"
        subtitle="One more step and your account is ready."
        footer={
          <>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand hover:underline">
              Log in
            </Link>
          </>
        }
      >
        <VerifyEmailStep
          email={pendingEmail}
          onVerified={() => {
            toast.success(`Welcome to Svarakshiya, ${form.firstName}!`);
            void navigate({ to: '/courses' });
          }}
          onStartOver={() => setPendingEmail(null)}
        />
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      direction="right"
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
      <GoogleButton
        onCredential={handleGoogleToken}
        onMockClick={() => handleGoogleToken('mock-google-id-token')}
        loading={google.isPending}
      />
      <AuthDivider compact />
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <AuthField
            id="firstName"
            label="First Name"
            autoComplete="given-name"
            className="h-10"
            value={form.firstName}
            error={errors.firstName}
            onChange={set('firstName')}
          />
          <AuthField
            id="lastName"
            label="Last Name"
            optional
            autoComplete="family-name"
            className="h-10"
            value={form.lastName}
            error={errors.lastName}
            onChange={set('lastName')}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <AuthField
            id="username"
            label="Username"
            autoComplete="username"
            placeholder="e.g. priya_stitches"
            className="h-10"
            value={form.username}
            error={errors.username}
            onChange={set('username')}
          />
          <PhoneInput
            id="phone"
            label="Phone"
            optional
            value={form.phone}
            error={errors.phone}
            onChange={(e164) => update({ phone: e164 })}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <AuthField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-10"
            value={form.email}
            error={errors.email}
            onChange={set('email')}
          />
          <AuthField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            className="h-10"
            value={form.password}
            error={errors.password}
            onChange={set('password')}
          />
        </div>
        <div>
          <div className="flex items-start gap-2.5 pt-0.5">
            <Checkbox
              id="terms"
              checked={form.terms}
              onCheckedChange={(v) => update({ terms: v === true })}
              aria-invalid={!!errors.terms}
              className="mt-0.5"
            />
            <label htmlFor="terms" className="text-xs leading-snug text-muted-foreground">
              I have read and agree to the{' '}
              <Link to="/terms" className="font-medium text-brand hover:underline">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="font-medium text-brand hover:underline">
                Privacy Policy
              </Link>
              .
            </label>
          </div>
          <FieldError message={errors.terms} />
        </div>
        <Button type="submit" className="h-10 w-full rounded-lg" disabled={register.isPending}>
          {register.isPending && <Loader2 className="animate-spin" />}
          Create account
        </Button>
      </form>
    </AuthPanel>
  );
}
