import { Check, Crown, Gift, Lock, Mail, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useBonuses, useMasterclass } from '@/hooks/useWorkshops';
import { useUI } from '@/components/layout/ui-context';

const PRO_BENEFITS = [
  'All Boutique Pro courses incl. pricing, grading & neckline engineering [Placeholder]',
  'Private Boutique Pro community channels [Placeholder]',
  'Monthly live fitting clinic with Saranya [Placeholder]',
  'Wholesale fabric sourcing list [Placeholder]',
];

export function CourseDialogs() {
  const { dialog, closeDialog, upgradeItem } = useUI();
  const { data: MASTERCLASS } = useMasterclass();
  const { data: BONUSES } = useBonuses();
  const onOpenChange = (o: boolean) => !o && closeDialog();

  return (
    <>
      <Dialog open={dialog === 'masterclass'} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[92vw] overflow-hidden rounded-xl p-0 sm:max-w-lg">
          <div className="bg-success p-6 text-success-foreground drafting-grid-light">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-foreground/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide tabular-nums">
              <Video className="size-3.5" /> Live on Zoom • {MASTERCLASS.dateLabel}
            </span>
            <DialogHeader className="mt-3 text-left">
              <DialogTitle className="text-xl font-bold text-success-foreground">
                {MASTERCLASS.title}
              </DialogTitle>
              <DialogDescription className="text-success-foreground/80">
                With Saranya Rambhilash • Masterclass offer{' '}
                <span className="font-bold tabular-nums">{MASTERCLASS.price}</span>
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="space-y-4 p-6 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Curriculum pillars
            </p>
            <ol className="space-y-3">
              {MASTERCLASS.pillars.map((p, i) => (
                <li
                  key={p}
                  className="flex items-start gap-3 border-b border-dashed border-border pb-3 last:border-0"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-bold text-brand tabular-nums">
                    {i + 1}
                  </span>
                  <span className="text-sm font-semibold">{p}</span>
                </li>
              ))}
            </ol>
            <div className="flex gap-3 rounded-lg bg-surface-2 p-3 text-sm">
              <Mail className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>{MASTERCLASS.note}.</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'zoom'} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[92vw] rounded-xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Zoom Access Info</DialogTitle>
            <DialogDescription>
              Kurti Pattern Making Masterclass • {MASTERCLASS.dateLabel}
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3 border-b border-dashed border-border pb-3">
              <Mail className="size-4 shrink-0 text-brand" />
              Your Zoom invite is sent to your registered email before the session.
            </li>
            <li className="flex gap-3 border-b border-dashed border-border pb-3">
              <Video className="size-4 shrink-0 text-brand" />
              Live on Zoom only — no recording is provided, so please join live.
            </li>
            <li className="flex gap-3">
              <Gift className="size-4 shrink-0 text-brand" />
              Attend live to unlock the 5 Special Bonuses (worth ₹6,995).
            </li>
          </ul>
          <p className="text-xs text-muted-foreground">
            Didn't get the email? Write to info@svarakshiya.com
          </p>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'bonus'} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[92vw] rounded-xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="size-5 text-brass" /> 5 Special Bonuses
            </DialogTitle>
            <DialogDescription>
              Total value <span className="font-bold tabular-nums text-foreground">₹6,995</span> •
              Unlocks right after live attendance
            </DialogDescription>
          </DialogHeader>
          <ol>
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
          <div className="flex items-center gap-2 rounded-lg bg-surface-2 p-3 text-xs text-muted-foreground">
            <Lock className="size-4 shrink-0" /> Printable guides unlock after you attend the 10 Dec
            live masterclass.
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'upgrade'} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[92vw] rounded-xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="size-5 text-brass" /> Boutique Pro [Placeholder]
            </DialogTitle>
            {upgradeItem && (
              <DialogDescription className="tabular-nums">{upgradeItem}</DialogDescription>
            )}
          </DialogHeader>
          <ul>
            {PRO_BENEFITS.map((b) => (
              <li
                key={b}
                className="flex gap-3 border-b border-dashed border-border py-2.5 text-sm last:border-0"
              >
                <Check className="mt-0.5 size-4 shrink-0 text-success" /> {b}
              </li>
            ))}
          </ul>
          <Button variant="brass" className="h-10 w-full rounded-lg" disabled>
            Checkout coming soon
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Online payment isn't connected yet.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
