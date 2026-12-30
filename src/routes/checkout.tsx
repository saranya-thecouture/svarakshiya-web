import { useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { BRAND_NAME } from '@/config/brand';
import { useAuthSession } from '@/lib/auth-session';
import {
  type PaymentPlan,
  useCreateRazorpayOrder,
  useMyPaymentOrders,
  usePaymentPlans,
  useVerifyRazorpayPayment,
} from '@/hooks/usePayments';

export const Route = createFileRoute('/checkout')({
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    courseId?: string;
    courseTitle?: string;
    plan?: string;
  } => ({
    courseId: typeof search.courseId === 'string' ? search.courseId : undefined,
    courseTitle: typeof search.courseTitle === 'string' ? search.courseTitle : undefined,
    plan: typeof search.plan === 'string' ? search.plan : undefined,
  }),
  head: () => ({ meta: [{ title: `Checkout — ${BRAND_NAME}` }] }),
  component: CheckoutPage,
});

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (err: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function formatInr(paise: number): string {
  return `₹${Math.round(paise / 100).toLocaleString('en-IN')}`;
}

function CheckoutPage() {
  const { courseId, courseTitle, plan: initialPlanSlug } = Route.useSearch();
  const session = useAuthSession();
  const { data: plansData, isLoading } = usePaymentPlans();
  const { data: ordersData } = useMyPaymentOrders();
  const createOrder = useCreateRazorpayOrder();
  const verifyPayment = useVerifyRazorpayPayment();

  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialPlanSlug ?? null);
  const [paying, setPaying] = useState(false);
  const [successPlan, setSuccessPlan] = useState<string | null>(null);

  const userMaxRank = session?.user.maxRank ?? 0;
  const plans = plansData?.plans ?? [];

  const activePlan: PaymentPlan | undefined =
    plans.find((p) => p.slug === selectedSlug) ??
    plans.find((p) => p.rank > userMaxRank) ??
    plans[0];

  const handlePay = async () => {
    if (!session) {
      toast.error('Please log in to complete your purchase');
      return;
    }
    if (!activePlan) return;

    setPaying(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        toast.error('Could not load Razorpay Checkout. Check your network connection.');
        setPaying(false);
        return;
      }

      const order = await createOrder.mutateAsync({
        planSlug: activePlan.slug,
        ...(courseId ? { courseId } : {}),
      });

      const rzp = new window.Razorpay({
        key: order.razorpayKeyId,
        amount: order.amountPaise,
        currency: order.currency,
        name: BRAND_NAME,
        description: order.planName,
        order_id: order.orderId,
        prefill: {
          name: `${session.user.firstName} ${session.user.lastName ?? ''}`.trim(),
          email: session.user.email,
        },
        theme: { color: '#B8336A' },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            const verified = await verifyPayment.mutateAsync({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setSuccessPlan(verified.planName);
            toast.success(`${verified.planName} unlocked!`);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Payment verification failed');
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => setPaying(false),
        },
      });

      rzp.on('payment.failed', (resp) => {
        toast.error(resp.error?.description ?? 'Payment failed');
        setPaying(false);
      });

      rzp.open();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not start payment');
      setPaying(false);
    }
  };

  if (successPlan) {
    return (
      <main className="mx-auto flex w-full max-w-[720px] flex-1 items-center justify-center px-4 py-12">
        <div className="w-full rounded-2xl border border-border bg-card p-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
            <CheckCircle2 className="size-8" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Payment Confirmed</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your <strong className="text-foreground">{successPlan}</strong> is now active. All
            unlocked courses and community channels are ready, and a confirmation email has been
            sent to <strong className="text-foreground">{session?.user.email}</strong>.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/courses"
              className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              Go to Courses
            </Link>
            <Link
              to="/community"
              className="rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-2"
            >
              Open Community
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1140px] flex-1 px-4 py-8 sm:px-6">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-tint px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
          <Sparkles className="size-3.5" /> Membership Upgrade
        </span>
        <h1 className="mt-2 text-2xl font-bold text-foreground">
          {courseTitle ? `Unlock "${courseTitle}"` : 'Choose Your Membership Plan'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Instant access to courses, pattern charts, and community channels via Razorpay.
        </p>
      </div>

      {!plansData?.isConfigured && !isLoading && (
        <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-300">
          Razorpay test/live keys (<code>RAZORPAY_KEY_ID</code> &amp;{' '}
          <code>RAZORPAY_KEY_SECRET</code>) are not configured on the backend yet.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {isLoading ? (
            <div className="rounded-xl border border-border bg-card p-6 text-xs text-muted-foreground">
              Loading membership plans...
            </div>
          ) : (
            plans.map((p) => {
              const unlocked = userMaxRank >= p.rank;
              const selected = activePlan?.slug === p.slug;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={unlocked}
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`flex w-full items-start justify-between gap-4 rounded-xl border p-5 text-left transition-colors ${
                    unlocked
                      ? 'cursor-default border-border bg-surface-2 opacity-70'
                      : selected
                        ? 'border-brand bg-tint/40'
                        : 'border-border bg-card hover:border-brand/50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-foreground">{p.name}</span>
                      {unlocked && (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-400">
                          Unlocked
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{p.billingLabel}</p>
                    <ul className="mt-2.5 space-y-1 text-xs text-muted-foreground">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-center gap-1.5">
                          <CheckCircle2 className="size-3.5 shrink-0 text-brand" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-lg font-extrabold text-foreground tabular-nums">
                      {formatInr(p.pricePaise)}
                    </div>
                    <div className="text-[11px] text-muted-foreground">INR</div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-sm font-semibold text-foreground">Order Summary</h2>
            {activePlan ? (
              <>
                <div className="mt-4 space-y-2 border-b border-border pb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plan</span>
                    <span className="font-semibold text-foreground">{activePlan.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Account</span>
                    <span className="text-foreground">{session?.user.email ?? 'Guest'}</span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <span>Total</span>
                    <span className="text-brand tabular-nums">
                      {formatInr(activePlan.pricePaise)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={paying || !plansData?.isConfigured || userMaxRank >= activePlan.rank}
                  onClick={() => void handlePay()}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CreditCard className="size-4" />
                  {userMaxRank >= activePlan.rank
                    ? 'Already Unlocked'
                    : paying
                      ? 'Opening Razorpay...'
                      : `Pay ${formatInr(activePlan.pricePaise)} with Razorpay`}
                </button>

                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                  <ShieldCheck className="size-3.5 text-emerald-500" />
                  Secured by Razorpay (UPI, Cards, NetBanking)
                </p>
              </>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">Select a plan to continue.</p>
            )}
          </div>

          {(ordersData?.orders.length ?? 0) > 0 && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Lock className="size-3.5" /> Your Recent Orders
              </h3>
              <div className="space-y-2.5">
                {ordersData?.orders.slice(0, 5).map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between border-b border-border pb-2 text-xs last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{o.planName}</p>
                      <p className="text-[11px] text-muted-foreground">{o.providerOrderId}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold tabular-nums">{formatInr(o.amountPaise)}</p>
                      <span
                        className={`text-[10px] font-bold uppercase ${
                          o.status === 'paid' ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
