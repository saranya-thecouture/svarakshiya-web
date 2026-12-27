import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useResendVerification, useVerifyEmail } from '@/hooks/useAuth';
import { FieldError } from './AuthCard';

const CODE_LENGTH = 6;
/** Matches the server's resend cooldown, so the button is enabled when it would work. */
const RESEND_COOLDOWN_SECONDS = 60;

/**
 * The second half of signing up when email confirmation is on: the account
 * exists, but there is no session until the code is entered.
 */
export function VerifyEmailStep({
  email,
  onVerified,
  onStartOver,
}: {
  email: string;
  onVerified: () => void;
  onStartOver: () => void;
}) {
  const verify = useVerifyEmail();
  const resend = useResendVerification();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const submit = (value: string) => {
    if (value.length !== CODE_LENGTH) {
      setError(`Enter the ${CODE_LENGTH}-digit code from your email`);
      return;
    }
    setError(undefined);
    verify.mutate(
      { email, code: value },
      {
        onSuccess: onVerified,
        onError: (err) => {
          // The server's message carries the useful detail — how many tries
          // are left, or that the code has expired — so show it as given.
          setError(err.message);
          setCode('');
          inputRef.current?.focus();
        },
      },
    );
  };

  const handleChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(digits);
    if (error) setError(undefined);
    // Pasting or autofilling the whole code should just work.
    if (digits.length === CODE_LENGTH) submit(digits);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        We sent a {CODE_LENGTH}-digit code to{' '}
        <span className="font-medium text-foreground">{email}</span>. Enter it to finish setting up
        your account.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(code);
        }}
        noValidate
      >
        <Label htmlFor="verification-code" className="mb-1.5 block text-sm">
          Confirmation code
        </Label>
        <Input
          id="verification-code"
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-invalid={!!error}
          className="h-12 rounded-lg bg-background text-center text-2xl font-semibold tracking-[0.5em]"
          placeholder="000000"
          value={code}
          onChange={(e) => handleChange(e.target.value)}
        />
        <FieldError message={error} />

        <Button type="submit" className="mt-4 w-full" disabled={verify.isPending}>
          {verify.isPending ? 'Checking…' : 'Confirm email'}
        </Button>
      </form>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          className="text-muted-foreground hover:underline"
          onClick={onStartOver}
        >
          Wrong address?
        </button>
        <button
          type="button"
          className="font-medium text-brand hover:underline disabled:text-muted-foreground disabled:no-underline"
          disabled={cooldown > 0 || resend.isPending}
          onClick={() =>
            resend.mutate(
              { email },
              {
                onSuccess: () => {
                  toast.success('A new code is on its way.');
                  setCooldown(RESEND_COOLDOWN_SECONDS);
                  setCode('');
                  setError(undefined);
                  inputRef.current?.focus();
                },
                onError: (err) => toast.error(err.message),
              },
            )
          }
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Send a new code'}
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        The code is good for 10 minutes. Check your spam folder if it has not arrived.
      </p>
    </div>
  );
}
