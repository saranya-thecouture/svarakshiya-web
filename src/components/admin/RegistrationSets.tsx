import { Check, Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  useAdminProgramMutations,
  useAdminPrograms,
  useAdminRoles,
  type AdminProgram,
  type AdminProgramInput,
} from '@/hooks/useAdmin';

/** The form's own shape: numbers live as strings while they are being typed. */
interface Draft {
  slug: string;
  title: string;
  description: string;
  priceInr: string;
  mrpInr: string;
  registrationMode: 'open' | 'closed';
  passPrefix: string;
  accessDurationDays: string;
  isActive: boolean;
  roleSlugs: string[];
}

const BLANK: Draft = {
  slug: '',
  title: '',
  description: '',
  priceInr: '',
  mrpInr: '',
  // A new set starts closed. Opening it takes money from real people, so that
  // is a decision to make on purpose, not one to arrive at by forgetting.
  registrationMode: 'closed',
  passPrefix: 'SVK',
  accessDurationDays: '',
  isActive: true,
  roleSlugs: [],
};

function toDraft(p: AdminProgram): Draft {
  return {
    slug: p.slug,
    title: p.title,
    description: p.description ?? '',
    priceInr: String(p.priceInr),
    mrpInr: p.mrpInr === null ? '' : String(p.mrpInr),
    registrationMode: p.registrationMode,
    passPrefix: p.passPrefix,
    accessDurationDays: p.accessDurationDays === null ? '' : String(p.accessDurationDays),
    isActive: p.isActive,
    roleSlugs: p.roleSlugs,
  };
}

/** Blank stays blank: an empty optional is absent, not zero. */
function optionalInt(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? Math.floor(n) : null;
}

function validate(draft: Draft): string | null {
  if (!/^[a-z0-9-]+$/.test(draft.slug)) {
    return 'The slug can use lower-case letters, numbers and hyphens only.';
  }
  if (!draft.title.trim()) return 'Give the registration set a title.';
  if (!/^[A-Z0-9]+$/.test(draft.passPrefix)) {
    return 'The pass prefix can use capital letters and numbers only.';
  }
  const price = optionalInt(draft.priceInr);
  if (price === null || price < 1) return 'Enter the price in whole rupees.';
  const mrp = optionalInt(draft.mrpInr);
  if (draft.mrpInr.trim() && (mrp === null || mrp < price)) {
    return 'The strike-through price should be higher than the price being charged.';
  }
  return null;
}

function toInput(draft: Draft): AdminProgramInput {
  return {
    slug: draft.slug.trim(),
    title: draft.title.trim(),
    description: draft.description.trim() || null,
    priceInr: optionalInt(draft.priceInr) ?? 0,
    mrpInr: optionalInt(draft.mrpInr),
    registrationMode: draft.registrationMode,
    passPrefix: draft.passPrefix.trim(),
    accessDurationDays: optionalInt(draft.accessDurationDays),
    isActive: draft.isActive,
    roleSlugs: draft.roleSlugs,
  };
}

function ModeBadge({ mode }: { mode: 'open' | 'closed' }) {
  return mode === 'open' ? (
    <Badge className="gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
      <Check className="size-3" />
      Taking payment
    </Badge>
  ) : (
    <Badge variant="secondary" className="gap-1">
      <X className="size-3" />
      Collecting interest
    </Badge>
  );
}

export function RegistrationSets() {
  const { data, isLoading } = useAdminPrograms();
  const { data: roleData } = useAdminRoles();
  const { createProgram, updateProgram } = useAdminProgramMutations();

  const [editing, setEditing] = useState<AdminProgram | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);

  const programs = data?.programs ?? [];
  const roles = roleData?.roles ?? [];
  const saving = createProgram.isPending || updateProgram.isPending;

  const openNew = () => {
    setEditing(null);
    setDraft(BLANK);
  };

  const openEdit = (p: AdminProgram) => {
    setEditing(p);
    setDraft(toDraft(p));
  };

  const close = () => {
    setEditing(null);
    setDraft(null);
  };

  const save = () => {
    if (!draft) return;
    const problem = validate(draft);
    if (problem) {
      toast.error(problem);
      return;
    }

    const body = toInput(draft);
    const done = {
      onSuccess: () => {
        toast.success(editing ? 'Registration set updated' : 'Registration set created');
        close();
      },
      onError: (err: Error) => toast.error(err.message),
    };

    if (editing) {
      updateProgram.mutate({ id: editing.id, ...body }, done);
    } else {
      createProgram.mutate(body, done);
    }
  };

  const patch = (changes: Partial<Draft>) =>
    setDraft((prev) => (prev ? { ...prev, ...changes } : prev));

  const toggleRole = (slug: string, on: boolean) =>
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            roleSlugs: on
              ? [...new Set([...prev.roleSlugs, slug])]
              : prev.roleSlugs.filter((s) => s !== slug),
          }
        : prev,
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          What the public pages charge, whether they take payment, and what a paid registration
          grants. Changes are live immediately — no deploy.
        </p>
        <Button onClick={openNew} className="gap-2">
          <Plus className="size-4" />
          New registration set
        </Button>
      </div>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-semibold">Registration set</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Pass</th>
                <th className="px-4 py-3 font-semibold">Grants</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && programs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    No registration sets yet.
                  </td>
                </tr>
              )}
              {programs.map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium text-foreground">{p.title}</div>
                    <div className="font-mono text-xs text-muted-foreground">{p.slug}</div>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    ₹{p.priceInr.toLocaleString('en-IN')}
                    {p.mrpInr !== null && (
                      <span className="ml-2 text-xs text-muted-foreground line-through">
                        ₹{p.mrpInr.toLocaleString('en-IN')}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <ModeBadge mode={p.registrationMode} />
                      {!p.isActive && <Badge variant="outline">Hidden</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{p.passPrefix}-…</td>
                  <td className="px-4 py-3">
                    {p.roleSlugs.length === 0 ? (
                      <span className="text-xs text-muted-foreground">Nothing</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {p.roleSlugs.map((slug) => (
                          <Badge key={slug} variant="secondary">
                            {slug}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="sm" className="gap-2" onClick={() => openEdit(p)}>
                      <Pencil className="size-4" />
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={draft !== null} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-h-[90vh] w-[92vw] max-w-2xl overflow-y-auto rounded-xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit registration set' : 'New registration set'}</DialogTitle>
          </DialogHeader>

          {draft && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="rs-slug">Slug</Label>
                  <Input
                    id="rs-slug"
                    value={draft.slug}
                    onChange={(e) => patch({ slug: e.target.value.toLowerCase() })}
                    placeholder="2-day-blouse-masterclass"
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Must match what the landing page asks for.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rs-prefix">Pass prefix</Label>
                  <Input
                    id="rs-prefix"
                    value={draft.passPrefix}
                    onChange={(e) => patch({ passPrefix: e.target.value.toUpperCase() })}
                    placeholder="SVK"
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Passes read {draft.passPrefix || 'SVK'}-1006.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rs-title">Title</Label>
                <Input
                  id="rs-title"
                  value={draft.title}
                  onChange={(e) => patch({ title: e.target.value })}
                  placeholder="2-Day Live Blouse Masterclass"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rs-description">Description</Label>
                <Textarea
                  id="rs-description"
                  value={draft.description}
                  onChange={(e) => patch({ description: e.target.value })}
                  rows={2}
                  placeholder="Internal note. The landing page copy lives in the site itself."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="rs-price">Price (₹)</Label>
                  <Input
                    id="rs-price"
                    inputMode="numeric"
                    value={draft.priceInr}
                    onChange={(e) => patch({ priceInr: e.target.value.replace(/\D/g, '') })}
                    placeholder="1999"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rs-mrp">Was (₹)</Label>
                  <Input
                    id="rs-mrp"
                    inputMode="numeric"
                    value={draft.mrpInr}
                    onChange={(e) => patch({ mrpInr: e.target.value.replace(/\D/g, '') })}
                    placeholder="14999"
                  />
                  <p className="text-xs text-muted-foreground">Optional strike-through.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rs-duration">Access (days)</Label>
                  <Input
                    id="rs-duration"
                    inputMode="numeric"
                    value={draft.accessDurationDays}
                    onChange={(e) =>
                      patch({ accessDurationDays: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="60"
                  />
                  <p className="text-xs text-muted-foreground">Blank means no expiry.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="rs-mode">Registration</Label>
                  <Select
                    value={draft.registrationMode}
                    onValueChange={(v) => patch({ registrationMode: v as 'open' | 'closed' })}
                  >
                    <SelectTrigger id="rs-mode">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open — take payment</SelectItem>
                      <SelectItem value="closed">Closed — collect interest</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {draft.registrationMode === 'open'
                      ? 'The page shows the payment form.'
                      : 'The page shows the interest form instead.'}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rs-active">Visible</Label>
                  <div className="flex h-9 items-center gap-3">
                    <Switch
                      id="rs-active"
                      checked={draft.isActive}
                      onCheckedChange={(v) => patch({ isActive: v })}
                    />
                    <span className="text-sm text-muted-foreground">
                      {draft.isActive ? 'Shown on the site' : 'Hidden entirely'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Hiding is not the same as closing: a closed set is still shown and priced.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Roles granted on payment</Label>
                <div className="flex flex-wrap gap-3 rounded-lg border border-border p-3">
                  {roles.length === 0 && (
                    <span className="text-xs text-muted-foreground">No roles available.</span>
                  )}
                  {roles.map((role) => (
                    <label
                      key={role.slug}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <Checkbox
                        checked={draft.roleSlugs.includes(role.slug)}
                        onCheckedChange={(v) => toggleRole(role.slug, v === true)}
                      />
                      {role.name}
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Nothing ticked means paying grants no access.
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={close} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
