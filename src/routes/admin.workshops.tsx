import { createFileRoute } from '@tanstack/react-router';
import {
  BadgeCheck,
  CircleAlert,
  Clock,
  Download,
  Mail,
  MessageCircle,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { RegistrationSets } from '@/components/admin/RegistrationSets';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useAdminProgramInterests,
  useAdminWorkshopRegistrations,
  type AdminProgramInterest,
  type AdminWorkshopRegistration,
} from '@/hooks/useAdmin';

export const Route = createFileRoute('/admin/workshops')({
  component: AdminWorkshopsPage,
});

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatAmount(rupees: number | null): string {
  if (rupees === null) return '—';
  // amount_inr is rupees. Razorpay works in paise, but the column does not:
  // create-order multiplies by 100 on its way out and stores the rupee figure.
  return `₹${rupees.toLocaleString('en-IN')}`;
}

/**
 * A row that did not end in payment is a person to call back, so the contact
 * details are the point of the table, not an afterthought.
 */
function ContactCell({ email, whatsapp }: { email: string; whatsapp: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <a
        href={`mailto:${email}`}
        className="inline-flex items-center gap-1.5 text-xs text-foreground hover:text-brand hover:underline"
      >
        <Mail className="size-3 shrink-0" />
        {email}
      </a>
      <a
        href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-brand hover:underline"
      >
        <MessageCircle className="size-3 shrink-0" />
        {whatsapp}
      </a>
    </div>
  );
}

function matchesQuery(query: string, haystack: string[]): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return haystack.some((h) => h.toLowerCase().includes(q));
}

function EmptyState({ message }: { message: string }) {
  return <div className="px-4 py-12 text-center text-sm text-muted-foreground">{message}</div>;
}

/** Download what is on screen, so a follow-up list can leave for a phone or a mail-merge. */
function toCsv(rows: Record<string, string>[]): string {
  const [first] = rows;
  if (!first) return '';
  const headers = Object.keys(first);
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  return [
    headers.map(escape).join(','),
    ...rows.map((r) => headers.map((h) => escape(r[h] ?? '')).join(',')),
  ].join('\n');
}

function downloadCsv(filename: string, rows: Record<string, string>[]) {
  const blob = new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function AdminWorkshopsPage() {
  const { data: regData, isLoading: regLoading } = useAdminWorkshopRegistrations();
  const { data: intData, isLoading: intLoading } = useAdminProgramInterests();
  const [query, setQuery] = useState('');

  const registrations = useMemo(() => regData?.registrations ?? [], [regData]);
  const interests = useMemo(() => intData?.interests ?? [], [intData]);

  const paid = useMemo(
    () =>
      registrations.filter(
        (r) =>
          r.status === 'paid' &&
          matchesQuery(query, [r.fullName, r.email, r.whatsapp, r.programTitle]),
      ),
    [registrations, query],
  );

  // Everything that is not paid is somebody worth calling: a failed card, or a
  // checkout they closed. Both arrive here with their details already captured,
  // because the registration row is written before Razorpay ever opens.
  const incomplete = useMemo(
    () =>
      registrations.filter(
        (r) =>
          r.status !== 'paid' &&
          matchesQuery(query, [r.fullName, r.email, r.whatsapp, r.programTitle]),
      ),
    [registrations, query],
  );

  const filteredInterests = useMemo(
    () =>
      interests.filter((i) =>
        matchesQuery(query, [i.fullName, i.email, i.whatsapp, i.programTitle]),
      ),
    [interests, query],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">Workshops &amp; leads</h2>
          <p className="text-xs text-muted-foreground">
            What the public pages offer, and everyone who responded to them.
          </p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email or number"
            className="pl-9"
            aria-label="Search registrations"
          />
        </div>
      </div>

      <Tabs defaultValue="paid">
        <TabsList>
          <TabsTrigger value="sets" className="gap-2">
            <SlidersHorizontal className="size-4" />
            Registration sets
          </TabsTrigger>
          <TabsTrigger value="paid" className="gap-2">
            <BadgeCheck className="size-4" />
            Registered
            <Badge variant="secondary">{paid.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="incomplete" className="gap-2">
            <CircleAlert className="size-4" />
            Not completed
            <Badge variant="secondary">{incomplete.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="interested" className="gap-2">
            <Sparkles className="size-4" />
            Interested
            <Badge variant="secondary">{filteredInterests.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sets" className="mt-4">
          <RegistrationSets />
        </TabsContent>

        <TabsContent value="paid" className="mt-4">
          <PaidTable rows={paid} loading={regLoading} />
        </TabsContent>

        <TabsContent value="incomplete" className="mt-4">
          <IncompleteTable rows={incomplete} loading={regLoading} />
        </TabsContent>

        <TabsContent value="interested" className="mt-4">
          <InterestTable rows={filteredInterests} loading={intLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ExportButton({ onClick, count }: { onClick: () => void; count: number }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick} disabled={count === 0} className="gap-2">
      <Download className="size-4" />
      Export CSV
    </Button>
  );
}

function PaidTable({ rows, loading }: { rows: AdminWorkshopRegistration[]; loading: boolean }) {
  if (loading)
    return (
      <Card className="p-0">
        <EmptyState message="Loading…" />
      </Card>
    );
  if (rows.length === 0)
    return (
      <Card className="p-0">
        <EmptyState message="No paid registrations yet." />
      </Card>
    );

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex justify-end border-b border-border px-4 py-2">
        <ExportButton
          count={rows.length}
          onClick={() =>
            downloadCsv(
              'registrations-paid.csv',
              rows.map((r) => ({
                Name: r.fullName,
                Email: r.email,
                WhatsApp: r.whatsapp,
                Programme: r.programTitle,
                Amount: formatAmount(r.amountInr),
                'Pass ID': r.passId ?? '',
                'Paid at': r.paidAt ?? '',
              })),
            )
          }
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 text-left font-semibold">Name</th>
              <th className="px-4 py-2.5 text-left font-semibold">Contact</th>
              <th className="px-4 py-2.5 text-left font-semibold">Programme</th>
              <th className="px-4 py-2.5 text-left font-semibold">Amount</th>
              <th className="px-4 py-2.5 text-left font-semibold">Pass</th>
              <th className="px-4 py-2.5 text-left font-semibold">Paid</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border align-top">
                <td className="px-4 py-3 font-medium text-foreground">
                  {r.fullName}
                  {r.skillLevel && (
                    <span className="block text-xs font-normal capitalize text-muted-foreground">
                      {r.skillLevel}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <ContactCell email={r.email} whatsapp={r.whatsapp} />
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{r.programTitle}</td>
                <td className="px-4 py-3 font-medium text-foreground">
                  {formatAmount(r.amountInr)}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                  {r.passId ?? '—'}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(r.paidAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function IncompleteTable({
  rows,
  loading,
}: {
  rows: AdminWorkshopRegistration[];
  loading: boolean;
}) {
  if (loading)
    return (
      <Card className="p-0">
        <EmptyState message="Loading…" />
      </Card>
    );
  if (rows.length === 0)
    return (
      <Card className="p-0">
        <EmptyState message="Nobody has dropped out of checkout. Good." />
      </Card>
    );

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
        <p className="text-xs text-muted-foreground">
          Details were captured before payment, so these are all reachable.
        </p>
        <ExportButton
          count={rows.length}
          onClick={() =>
            downloadCsv(
              'registrations-follow-up.csv',
              rows.map((r) => ({
                Name: r.fullName,
                Email: r.email,
                WhatsApp: r.whatsapp,
                Programme: r.programTitle,
                Status: r.status,
                Reason: r.failureReason ?? '',
                Started: r.createdAt,
              })),
            )
          }
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 text-left font-semibold">Name</th>
              <th className="px-4 py-2.5 text-left font-semibold">Contact</th>
              <th className="px-4 py-2.5 text-left font-semibold">Programme</th>
              <th className="px-4 py-2.5 text-left font-semibold">What happened</th>
              <th className="px-4 py-2.5 text-left font-semibold">Started</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border align-top">
                <td className="px-4 py-3 font-medium text-foreground">{r.fullName}</td>
                <td className="px-4 py-3">
                  <ContactCell email={r.email} whatsapp={r.whatsapp} />
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{r.programTitle}</td>
                <td className="px-4 py-3">
                  <Badge variant={r.status === 'failed' ? 'destructive' : 'secondary'}>
                    {r.status === 'pending' ? (
                      <>
                        <Clock className="mr-1 size-3" />
                        Never finished
                      </>
                    ) : (
                      r.status
                    )}
                  </Badge>
                  {r.failureReason && (
                    <p className="mt-1 max-w-xs text-xs text-muted-foreground">{r.failureReason}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {formatDate(r.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function InterestTable({ rows, loading }: { rows: AdminProgramInterest[]; loading: boolean }) {
  if (loading)
    return (
      <Card className="p-0">
        <EmptyState message="Loading…" />
      </Card>
    );
  if (rows.length === 0)
    return (
      <Card className="p-0">
        <EmptyState message="Nobody has registered interest yet." />
      </Card>
    );

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
        <p className="text-xs text-muted-foreground">
          Asked to hear about a future session. No payment was taken.
        </p>
        <ExportButton
          count={rows.length}
          onClick={() =>
            downloadCsv(
              'programme-interest.csv',
              rows.map((r) => ({
                Name: r.fullName,
                Email: r.email,
                WhatsApp: r.whatsapp,
                Programme: r.programTitle,
                'Skill level': r.skillLevel ?? '',
                'Has account': r.hasAccount ? 'yes' : 'no',
                Asked: r.createdAt,
              })),
            )
          }
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 text-left font-semibold">Name</th>
              <th className="px-4 py-2.5 text-left font-semibold">Contact</th>
              <th className="px-4 py-2.5 text-left font-semibold">Programme</th>
              <th className="px-4 py-2.5 text-left font-semibold">Level</th>
              <th className="px-4 py-2.5 text-left font-semibold">Asked</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border align-top">
                <td className="px-4 py-3 font-medium text-foreground">
                  {r.fullName}
                  {r.hasAccount && (
                    <Badge variant="secondary" className="ml-2 align-middle text-[10px]">
                      has account
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-3">
                  <ContactCell email={r.email} whatsapp={r.whatsapp} />
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{r.programTitle}</td>
                <td className="px-4 py-3 text-xs capitalize text-muted-foreground">
                  {r.skillLevel ?? '—'}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {formatDate(r.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
