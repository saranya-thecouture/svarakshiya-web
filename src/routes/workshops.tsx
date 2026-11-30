import { createFileRoute } from '@tanstack/react-router';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Gift,
  Mail,
  Monitor,
  Ruler,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useBonuses, useMasterclass } from '@/hooks/useWorkshops';
import { LiveBanner } from '@/components/community/LiveBanner';
import { SiteFooter } from '@/components/layout/SiteFooter';

export const Route = createFileRoute('/workshops')({
  head: () => ({
    meta: [
      { title: 'Live Workshops — Kurti Pattern Making Masterclass | Svarakshiya' },
      {
        name: 'description',
        content:
          'Join the live Kurti Pattern Making Masterclass on Zoom, 10 Dec 2026, 11 AM–2 PM IST. ₹99 with 5 bonuses worth ₹6,995.',
      },
      { property: 'og:title', content: 'Kurti Pattern Making Masterclass — Live on Zoom' },
      {
        property: 'og:description',
        content: '10 Dec 2026, 11 AM–2 PM IST. ₹99 with 5 bonuses worth ₹6,995.',
      },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: WorkshopsPage,
});

const FACTS = [
  { icon: CalendarDays, label: 'Date', value: 'Thu, 10 Dec 2026' },
  { icon: Clock, label: 'Time', value: '11:00 AM – 2:00 PM IST' },
  { icon: Monitor, label: 'Where', value: 'Zoom Live (no recording)' },
  { icon: Gift, label: 'Bonuses', value: '5 guides worth ₹6,995' },
];

const AUDIENCE = [
  'Home tailors who want kurtis to fit right the first time',
  'Boutique owners drafting custom-fit patterns for clients',
  'Fashion design students learning professional drafting',
  'Beginners who know basic stitching and want to draft their own patterns',
];

const KEEP_READY = [
  'Measuring tape',
  'Pattern / brown paper',
  'Pencil & eraser',
  'Long scale (24")',
  'Notebook for formulas',
];

const FAQ = [
  {
    q: 'Will there be a recording?',
    a: 'No. The masterclass is live on Zoom only and no recording is provided, so please plan to attend live.',
  },
  {
    q: 'How do I get the Zoom link?',
    a: "The Zoom invite is sent to your registered email before the session. If it doesn't arrive, write to info@svarakshiya.com.",
  },
  {
    q: 'When do I get the 5 bonuses?',
    a: 'All 5 Special Bonuses (worth ₹6,995) unlock right after you attend the live session.',
  },
  {
    q: 'Do I need prior experience?',
    a: 'Basic familiarity with stitching helps, but the measurements and drafting are taught step by step.',
  },
];

function WorkshopsPage() {
  const { data: MASTERCLASS } = useMasterclass();
  const { data: BONUSES } = useBonuses();
  return (
    <>
      <main className="mx-auto max-w-[1240px] px-5 pb-16 pt-7">
        <p className="text-[11px] font-bold uppercase tracking-widest text-brand">Live Workshops</p>
        <h1 className="mt-1 text-[28px] font-bold tracking-tight">
          Kurti Pattern Making Masterclass
        </h1>
        <p className="mt-1 text-muted-foreground">
          With Saranya Rambhilash • Fashion Educator &amp; Pattern Making Specialist
        </p>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-8">
            <LiveBanner />

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {FACTS.map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-xl border border-border bg-card p-4">
                  <Icon className="size-5 text-brand" />
                  <p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                  <p className="text-sm font-semibold tabular-nums">{value}</p>
                </div>
              ))}
            </div>

            <section>
              <h2 className="text-xl font-bold">What you'll learn</h2>
              <ol className="mt-4 grid gap-3 md:grid-cols-3">
                {MASTERCLASS.pillars.map((p, i) => (
                  <li key={p} className="rounded-xl border border-border bg-card p-5">
                    <span className="flex size-8 items-center justify-center rounded-full bg-tint text-sm font-bold text-brand tabular-nums">
                      {i + 1}
                    </span>
                    <p className="mt-3 font-semibold">{p}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-lg font-bold">Who it's for</h2>
                <ul className="mt-3">
                  {AUDIENCE.map((a) => (
                    <li
                      key={a}
                      className="flex gap-3 border-b border-dashed border-border py-2.5 text-sm last:border-0"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-success" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Ruler className="size-5 text-brand" />
                  Keep these ready
                </h2>
                <ul className="mt-3">
                  {KEEP_READY.map((a) => (
                    <li
                      key={a}
                      className="flex gap-3 border-b border-dashed border-border py-2.5 text-sm last:border-0"
                    >
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brass" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Gift className="size-5 text-brass" />5 Special Bonuses
                </h2>
                <span className="text-sm text-muted-foreground">
                  Total value <span className="font-bold tabular-nums text-foreground">₹6,995</span>{' '}
                  • unlock after live attendance
                </span>
              </div>
              <ol className="mt-3">
                {BONUSES.map((b, i) => (
                  <li
                    key={b.title}
                    className="flex items-center gap-3 border-b border-dashed border-border py-3 last:border-0"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-bold text-brand tabular-nums">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-semibold">{b.title}</span>
                    <span className="shrink-0 rounded-full bg-brass/15 px-2.5 py-1 text-[11px] font-bold text-brass tabular-nums">
                      Worth {b.worth}
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                SR
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Your mentor
                </p>
                <h2 className="text-lg font-bold">Saranya Rambhilash</h2>
                <p className="text-sm text-muted-foreground">
                  Fashion Educator &amp; Pattern Making Specialist • 6+ Years Experience • 100K+
                  learning community
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold">Questions</h2>
              <Accordion type="single" collapsible className="mt-2">
                {FAQ.map((f) => (
                  <AccordionItem key={f.q} value={f.q}>
                    <AccordionTrigger className="text-left font-semibold">{f.q}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          </div>

          <aside className="lg:sticky lg:top-[88px] lg:self-start">
            <RegisterCard />
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function RegisterCard() {
  const { data: MASTERCLASS } = useMasterclass();
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (done) {
    return (
      <div id="register" className="rounded-xl border border-success/40 bg-card p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-success" />
        <h2 className="mt-3 text-lg font-bold">You're on the list, {done}!</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The Zoom invite for 10 Dec will be sent to your registered email.
        </p>
        <p className="mt-3 rounded-lg bg-surface-2 p-3 text-xs text-muted-foreground">
          [Demo] Online payment and saved registrations aren't connected yet.
        </p>
      </div>
    );
  }

  return (
    <form
      id="register"
      className="rounded-xl border border-border bg-card p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const name = String(fd.get('name') ?? '').trim();
        const email = String(fd.get('email') ?? '').trim();
        const phone = String(fd.get('phone') ?? '').replace(/\D/g, '');
        if (!name) return setError('Please enter your name.');
        if (!/^\S+@\S+\.\S+$/.test(email))
          return setError('Please enter a valid email — your Zoom invite goes here.');
        if (phone.length < 10) return setError('Please enter a 10-digit WhatsApp number.');
        setError(null);
        setDone(name.split(' ')[0] ?? name);
      }}
    >
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold tabular-nums">{MASTERCLASS.price}</span>
        <span className="text-sm text-muted-foreground">Masterclass offer</span>
      </div>
      <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-success">
        <Video className="size-3.5" />
        Live on Zoom • 10 Dec 2026
      </p>
      <div className="mt-5 space-y-3">
        {[
          {
            name: 'name',
            label: 'Full name',
            type: 'text',
            placeholder: 'Priya Raman',
            auto: 'name',
          },
          {
            name: 'email',
            label: 'Email (for your Zoom invite)',
            type: 'email',
            placeholder: 'you@example.com',
            auto: 'email',
          },
          {
            name: 'phone',
            label: 'WhatsApp number',
            type: 'tel',
            placeholder: '98765 43210',
            auto: 'tel',
          },
        ].map((f) => (
          <label key={f.name} className="block">
            <span className="text-xs font-semibold">{f.label}</span>
            <input
              name={f.name}
              type={f.type}
              autoComplete={f.auto}
              placeholder={f.placeholder}
              className="mt-1 h-10 w-full rounded-lg border border-transparent bg-surface-2 px-3 text-sm outline-hidden placeholder:text-muted-foreground focus:border-brand/50"
            />
          </label>
        ))}
        <label className="block">
          <span className="text-xs font-semibold">Your experience</span>
          <select
            name="level"
            className="mt-1 h-10 w-full rounded-lg border border-transparent bg-surface-2 px-3 text-sm outline-hidden focus:border-brand/50"
          >
            <option>Beginner</option>
            <option>Home Tailor</option>
            <option>Boutique Owner</option>
            <option>Fashion Student</option>
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="mt-5 h-11 w-full rounded-lg text-base">
        Register for {MASTERCLASS.price}
      </Button>
      <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
        <li className="flex gap-2">
          <Mail className="size-3.5 shrink-0" />
          Zoom invite sent to your email
        </li>
        <li className="flex gap-2">
          <Gift className="size-3.5 shrink-0" />5 bonuses worth ₹6,995 after attending
        </li>
      </ul>
    </form>
  );
}
