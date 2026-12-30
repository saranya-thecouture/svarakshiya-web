import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { CreditCard, Eye, Flag, Mail, Plus, Send, Sliders, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { type AdminPlan, useAdminPlans, useUpdateAdminPlan } from '@/hooks/usePayments';
import {
  type AdminAppPreference,
  type AdminFeatureFlag,
  type AdminTemplate,
  useAdminAppPreferences,
  useAdminFeatureFlags,
  useAdminTemplates,
  useCreateAppPreference,
  useCreateFeatureFlag,
  useCreateTemplate,
  useDeleteAppPreference,
  useDeleteFeatureFlag,
  useDeleteTemplate,
  useTestSendTemplate,
  useUpdateAppPreference,
  useUpdateFeatureFlag,
  useUpdateTemplate,
} from '@/hooks/useAppConfig';

export const Route = createFileRoute('/admin/config')({
  component: AdminConfigPage,
});

type SectionTab = 'flags' | 'prefs' | 'templates' | 'plans';

function AdminConfigPage() {
  const [section, setSection] = useState<SectionTab>('flags');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'flags' as const, label: 'Feature Flags', icon: Flag },
          { id: 'prefs' as const, label: 'App Preferences', icon: Sliders },
          { id: 'templates' as const, label: 'Email & Message Templates', icon: Mail },
          { id: 'plans' as const, label: 'Plans & Pricing', icon: CreditCard },
        ].map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'border-brand bg-tint text-brand'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="size-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {section === 'flags' && <FeatureFlagsPanel />}
      {section === 'prefs' && <AppPreferencesPanel />}
      {section === 'templates' && <TemplatesPanel />}
      {section === 'plans' && <PlansPanel />}
    </div>
  );
}

function FeatureFlagsPanel() {
  const { data, isLoading } = useAdminFeatureFlags();
  const createFlag = useCreateFeatureFlag();
  const updateFlag = useUpdateFeatureFlag();
  const deleteFlag = useDeleteFeatureFlag();

  const [key, setKey] = useState('');
  const [valueType, setValueType] = useState<AdminFeatureFlag['valueType']>('boolean');
  const [value, setValue] = useState('true');
  const [description, setDescription] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createFlag.mutateAsync({ key: key.trim(), value, valueType, description });
      toast.success(`Feature flag "${key.trim()}" created`);
      setKey('');
      setValue('true');
      setDescription('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create flag');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Add Feature Flag</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <input
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="e.g. dm_enabled"
            required
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
          />
          <select
            value={valueType}
            onChange={(e) => setValueType(e.target.value as AdminFeatureFlag['valueType'])}
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="boolean">boolean</option>
            <option value="string">string</option>
            <option value="number">number</option>
            <option value="json">json</option>
          </select>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="true / value"
            required
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
          />
        </div>
        <button
          type="submit"
          disabled={createFlag.isPending}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
        >
          <Plus className="size-3.5" /> Add Flag
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {isLoading ? (
          <div className="p-6 text-xs text-muted-foreground">Loading feature flags...</div>
        ) : (
          <div className="divide-y divide-border">
            {(data?.flags ?? []).map((flag) => (
              <FlagRow
                key={flag.key}
                flag={flag}
                onUpdate={async (nextVal) => {
                  try {
                    await updateFlag.mutateAsync({ key: flag.key, value: nextVal });
                    toast.success(`Updated ${flag.key}`);
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : 'Update failed');
                  }
                }}
                onDelete={async () => {
                  try {
                    await deleteFlag.mutateAsync(flag.key);
                    toast.success(`Deleted ${flag.key}`);
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : 'Delete failed');
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FlagRow({
  flag,
  onUpdate,
  onDelete,
}: {
  flag: AdminFeatureFlag;
  onUpdate: (nextValue: string) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [draft, setDraft] = useState(flag.value);
  const isBool = flag.valueType === 'boolean';
  const enabled = flag.value.trim().toLowerCase() === 'true';

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <code className="rounded bg-surface-2 px-2 py-0.5 text-xs font-semibold text-foreground">
            {flag.key}
          </code>
          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            {flag.valueType}
          </span>
        </div>
        {flag.description && (
          <p className="mt-1 text-xs text-muted-foreground">{flag.description}</p>
        )}
        <p className="mt-1 text-[11px] text-muted-foreground">
          Updated {new Date(flag.updatedAt).toLocaleString()}
          {flag.updatedByName ? ` by ${flag.updatedByName}` : ''}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {isBool ? (
          <button
            type="button"
            onClick={() => void onUpdate(enabled ? 'false' : 'true')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              enabled
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'border border-border bg-surface-2 text-muted-foreground hover:text-foreground'
            }`}
          >
            {enabled ? 'Enabled' : 'Disabled'}
          </button>
        ) : (
          <>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="h-8 w-44 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
            />
            <button
              type="button"
              onClick={() => void onUpdate(draft)}
              className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold hover:bg-surface-2"
            >
              Save
            </button>
          </>
        )}
        <button
          type="button"
          title="Hard-delete flag"
          onClick={() => void onDelete()}
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );
}

function AppPreferencesPanel() {
  const { data, isLoading } = useAdminAppPreferences();
  const { data: tplData } = useAdminTemplates();
  const createPref = useCreateAppPreference();
  const updatePref = useUpdateAppPreference();
  const deletePref = useDeleteAppPreference();

  const [key, setKey] = useState('');
  const [valueType, setValueType] = useState<AdminAppPreference['valueType']>('string');
  const [value, setValue] = useState('');
  const [description, setDescription] = useState('');

  const templateKeys = (tplData?.templates ?? []).map((t) => t.key);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPref.mutateAsync({ key: key.trim(), value, valueType, description });
      toast.success(`Preference "${key.trim()}" created`);
      setKey('');
      setValue('');
      setDescription('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create preference');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Add Application Preference</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <input
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="e.g. email_from_address"
            required
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
          />
          <select
            value={valueType}
            onChange={(e) => setValueType(e.target.value as AdminAppPreference['valueType'])}
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="string">string</option>
            <option value="template_key">template_key</option>
            <option value="number">number</option>
            <option value="boolean">boolean</option>
            <option value="json">json</option>
          </select>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Value"
            required
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
          />
        </div>
        <button
          type="submit"
          disabled={createPref.isPending}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
        >
          <Plus className="size-3.5" /> Add Preference
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {isLoading ? (
          <div className="p-6 text-xs text-muted-foreground">Loading preferences...</div>
        ) : (
          <div className="divide-y divide-border">
            {(data?.preferences ?? []).map((pref) => (
              <PrefRow
                key={pref.key}
                pref={pref}
                templateKeys={templateKeys}
                onUpdate={async (nextVal) => {
                  try {
                    await updatePref.mutateAsync({ key: pref.key, value: nextVal });
                    toast.success(`Saved ${pref.key}`);
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : 'Update failed');
                  }
                }}
                onDelete={async () => {
                  try {
                    await deletePref.mutateAsync(pref.key);
                    toast.success(`Deleted ${pref.key}`);
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : 'Delete failed');
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PrefRow({
  pref,
  templateKeys,
  onUpdate,
  onDelete,
}: {
  pref: AdminAppPreference;
  templateKeys: string[];
  onUpdate: (nextValue: string) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [draft, setDraft] = useState(pref.value);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <code className="rounded bg-surface-2 px-2 py-0.5 text-xs font-semibold text-foreground">
            {pref.key}
          </code>
          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            {pref.valueType}
          </span>
        </div>
        {pref.description && (
          <p className="mt-1 text-xs text-muted-foreground">{pref.description}</p>
        )}
        <p className="mt-1 text-[11px] text-muted-foreground">
          Updated {new Date(pref.updatedAt).toLocaleString()}
          {pref.updatedByName ? ` by ${pref.updatedByName}` : ''}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {pref.valueType === 'template_key' && templateKeys.length > 0 ? (
          <select
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
          >
            {templateKeys.map((tk) => (
              <option key={tk} value={tk}>
                {tk}
              </option>
            ))}
          </select>
        ) : (
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="h-8 w-64 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
          />
        )}
        <button
          type="button"
          onClick={() => void onUpdate(draft)}
          className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover"
        >
          Save
        </button>
        <button
          type="button"
          title="Delete preference"
          onClick={() => void onDelete()}
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );
}

function TemplatesPanel() {
  const { data, isLoading } = useAdminTemplates();
  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();
  const deleteTemplate = useDeleteTemplate();
  const testSend = useTestSendTemplate();

  const [selected, setSelected] = useState<AdminTemplate | null>(null);
  const [creating, setCreating] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [testEmail, setTestEmail] = useState('');

  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const [channel, setChannel] = useState<AdminTemplate['channel']>('email');
  const [subject, setSubject] = useState('');
  const [bodyHtml, setBodyHtml] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [isActive, setIsActive] = useState(true);

  const loadTemplate = (t: AdminTemplate) => {
    setCreating(false);
    setSelected(t);
    setKey(t.key);
    setName(t.name);
    setChannel(t.channel);
    setSubject(t.subject ?? '');
    setBodyHtml(t.bodyHtml ?? '');
    setBodyText(t.bodyText);
    setIsActive(t.isActive);
  };

  const startNew = () => {
    setSelected(null);
    setCreating(true);
    setKey('');
    setName('');
    setChannel('email');
    setSubject('');
    setBodyHtml('');
    setBodyText('');
    setIsActive(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (creating) {
        await createTemplate.mutateAsync({
          key: key.trim(),
          name: name.trim(),
          channel,
          subject: subject || undefined,
          bodyHtml: bodyHtml || undefined,
          bodyText,
          isActive,
        });
        toast.success(`Template "${key.trim()}" created`);
        setCreating(false);
      } else if (selected) {
        await updateTemplate.mutateAsync({
          key: selected.key,
          name: name.trim(),
          channel,
          subject: subject || null,
          bodyHtml: bodyHtml || null,
          bodyText,
          isActive,
        });
        toast.success(`Template "${selected.key}" updated`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save template');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Templates</h2>
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover"
          >
            <Plus className="size-3.5" /> New
          </button>
        </div>

        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {isLoading ? (
            <div className="p-4 text-xs text-muted-foreground">Loading templates...</div>
          ) : (
            (data?.templates ?? []).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => loadTemplate(t)}
                className={`flex w-full items-start justify-between gap-2 p-3.5 text-left transition-colors ${
                  selected?.key === t.key && !creating ? 'bg-tint' : 'hover:bg-surface-2'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground">{t.name}</p>
                  <code className="text-[11px] text-muted-foreground">{t.key}</code>
                </div>
                <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">
                  {t.channel}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="lg:col-span-8">
        {!selected && !creating ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-xs text-muted-foreground">
            Select a template on the left to edit, preview, or send a test email — or click{' '}
            <strong>New</strong> to create one.
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-xl border border-border bg-card p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                {creating ? 'Create New Template' : `Edit: ${selected?.key}`}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold hover:bg-surface-2"
                >
                  <Eye className="size-3.5" /> {showPreview ? 'Hide Preview' : 'Preview HTML'}
                </button>
                {!creating && selected && (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteTemplate.mutateAsync(selected.key);
                      setSelected(null);
                      toast.success(`Deleted ${selected.key}`);
                    }}
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={key}
                onChange={(e) => setKey(e.target.value)}
                disabled={!creating}
                placeholder="Template key (e.g. email_otp)"
                required
                className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground disabled:opacity-60"
              />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Human name"
                required
                className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
              />
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as AdminTemplate['channel'])}
                className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
              >
                <option value="email">email</option>
                <option value="sms">sms</option>
                <option value="whatsapp">whatsapp</option>
              </select>
            </div>

            {channel === 'email' && (
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email Subject"
                className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
              />
            )}

            {channel === 'email' && (
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  HTML Body
                </label>
                <textarea
                  value={bodyHtml}
                  onChange={(e) => setBodyHtml(e.target.value)}
                  rows={8}
                  className="w-full rounded-lg border border-border bg-background p-3 font-mono text-xs text-foreground"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Plain Text / {channel.toUpperCase()} Body
              </label>
              <textarea
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                rows={4}
                required
                className="w-full rounded-lg border border-border bg-background p-3 text-xs text-foreground"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active
              </label>
              <button
                type="submit"
                className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
              >
                {creating ? 'Create Template' : 'Save Template'}
              </button>
            </div>

            {!creating && selected && channel === 'email' && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="Send test email to..."
                  className="h-9 flex-1 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
                />
                <button
                  type="button"
                  disabled={!testEmail || testSend.isPending}
                  onClick={async () => {
                    try {
                      const res = await testSend.mutateAsync({
                        key: selected.key,
                        to: testEmail,
                      });
                      toast.success(`Test email sent (${res.mode})`);
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : 'Test send failed');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3.5 py-2 text-xs font-semibold hover:bg-surface-3 disabled:opacity-50"
                >
                  <Send className="size-3.5" /> Test Send
                </button>
              </div>
            )}

            {showPreview && channel === 'email' && bodyHtml && (
              <div className="overflow-hidden rounded-lg border border-border bg-white">
                <iframe
                  title="Email HTML Preview"
                  srcDoc={bodyHtml}
                  sandbox=""
                  className="h-[420px] w-full border-0"
                />
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

function PlansPanel() {
  const { data, isLoading } = useAdminPlans();
  const updatePlan = useUpdateAdminPlan();

  if (isLoading) {
    return <div className="p-6 text-xs text-muted-foreground">Loading membership plans...</div>;
  }

  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {(data?.plans ?? []).map((plan) => (
        <PlanRow
          key={plan.id}
          plan={plan}
          onSave={async (patch) => {
            try {
              await updatePlan.mutateAsync({ planId: plan.id, ...patch });
              toast.success(`Updated ${plan.name}`);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : 'Failed to update plan');
            }
          }}
        />
      ))}
    </div>
  );
}

function PlanRow({
  plan,
  onSave,
}: {
  plan: AdminPlan;
  onSave: (patch: {
    name?: string;
    pricePaise?: number;
    billingLabel?: string;
    isActive?: boolean;
  }) => Promise<void>;
}) {
  const [name, setName] = useState(plan.name);
  const [priceInr, setPriceInr] = useState(String(Math.round(plan.pricePaise / 100)));
  const [billingLabel, setBillingLabel] = useState(plan.billingLabel);
  const [isActive, setIsActive] = useState(plan.isActive);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="min-w-[180px]">
        <div className="flex items-center gap-2">
          <code className="rounded bg-surface-2 px-2 py-0.5 text-xs font-semibold text-foreground">
            {plan.slug}
          </code>
          <span className="text-[11px] text-muted-foreground">Rank {plan.rank}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-8 w-44 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
        />
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">₹</span>
          <input
            type="number"
            min={1}
            value={priceInr}
            onChange={(e) => setPriceInr(e.target.value)}
            className="h-8 w-24 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground tabular-nums"
          />
        </div>
        <input
          value={billingLabel}
          onChange={(e) => setBillingLabel(e.target.value)}
          className="h-8 w-36 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
        />
        <label className="inline-flex items-center gap-1.5 px-2 text-xs text-foreground">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          Active
        </label>
        <button
          type="button"
          onClick={() =>
            void onSave({
              name: name.trim(),
              pricePaise: Math.max(100, Math.round(Number(priceInr) * 100)),
              billingLabel: billingLabel.trim(),
              isActive,
            })
          }
          className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover"
        >
          Save
        </button>
      </div>
    </div>
  );
}
