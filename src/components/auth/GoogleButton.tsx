import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { env, isLovableMode } from '@/config/env';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }) => void;
  prompt?: () => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      width?: number;
    },
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

let gsiScriptPromise: Promise<void> | null = null;

function loadGoogleGsiScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google script')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

export function GoogleButton({
  onCredential,
  onMockClick,
  loading,
}: {
  onCredential: (idToken: string) => void;
  onMockClick?: () => void;
  loading?: boolean;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const gsiRef = useRef<HTMLDivElement>(null);
  const onCredentialRef = useRef(onCredential);
  onCredentialRef.current = onCredential;
  const [gsiReady, setGsiReady] = useState(false);

  const useRealGoogle = !isLovableMode && Boolean(env.googleClientId);

  useEffect(() => {
    if (!useRealGoogle) return;
    let cancelled = false;
    setGsiReady(false);

    void loadGoogleGsiScript()
      .then(() => {
        if (cancelled || !gsiRef.current || !window.google?.accounts?.id) return;
        window.google.accounts.id.initialize({
          client_id: env.googleClientId,
          callback: (resp) => {
            if (resp.credential) {
              onCredentialRef.current(resp.credential);
            } else {
              toast.error('Google did not return an ID token.');
            }
          },
        });
        gsiRef.current.innerHTML = '';
        const width = Math.min(wrapperRef.current?.offsetWidth || 380, 400);
        window.google.accounts.id.renderButton(gsiRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width,
        });
        setGsiReady(true);
      })
      .catch(() => {
        // Fallback button handles click if script fails to load
      });

    return () => {
      cancelled = true;
    };
  }, [useRealGoogle]);

  return (
    <div ref={wrapperRef} className="relative h-11 w-full overflow-hidden rounded-lg">
      <button
        type="button"
        onClick={() => {
          if (isLovableMode && onMockClick) {
            onMockClick();
            return;
          }
          if (!env.googleClientId) {
            toast.error('Google sign-in is not configured (missing VITE_GOOGLE_CLIENT_ID).');
            return;
          }
          window.google?.accounts?.id?.prompt?.();
        }}
        disabled={loading}
        className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-google-border bg-google px-3 text-sm font-medium text-google-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="size-[18px] animate-spin" aria-hidden="true" />
        ) : (
          <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
            <path
              className="fill-google-blue"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              className="fill-google-green"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              className="fill-google-yellow"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              className="fill-google-red"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
        )}
        Continue with Google
      </button>
      {useRealGoogle && (
        <div
          ref={gsiRef}
          className={`absolute inset-0 z-10 flex scale-[1.15] items-center justify-center opacity-[0.001] ${loading || !gsiReady ? 'pointer-events-none' : 'pointer-events-auto'}`}
        />
      )}
    </div>
  );
}
