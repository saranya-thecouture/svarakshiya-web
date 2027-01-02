import { createFileRoute } from '@tanstack/react-router';
import {
  Check,
  KeyRound,
  Plus,
  Search,
  Shield,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

/** A role slug: lower-case, hyphenated, matching what the API accepts. */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthSession } from '@/hooks/useAuth';
import {
  useAdminRbac,
  useAdminRbacMutations,
  useAdminUsers,
  type AdminRoleRbac,
  type AdminUser,
} from '@/hooks/useAdmin';

export const Route = createFileRoute('/admin/users')({
  component: AdminUsersPage,
});

function initials(user: AdminUser) {
  const full = `${user.firstName} ${user.lastName}`.trim() || user.username;
  return (
    full
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U'
  );
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function UserRow({
  user,
  allRoles,
  isSelf,
  onSaveRoles,
  onToggleStatus,
  savingRoles,
  savingStatus,
}: {
  user: AdminUser;
  allRoles: AdminRoleRbac[];
  isSelf: boolean;
  onSaveRoles: (userId: string, roleSlugs: string[]) => Promise<void>;
  onToggleStatus: (userId: string, isActive: boolean) => Promise<void>;
  savingRoles: boolean;
  savingStatus: boolean;
}) {
  const currentSlugs = useMemo(() => user.roles.map((r) => r.slug), [user.roles]);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(currentSlugs);
  const [editing, setEditing] = useState(false);

  const dirty = !sameSet(selectedSlugs, currentSlugs);
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || user.username;

  const toggleSlug = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  return (
    <Card className="border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-bold text-brand">
            {initials(user)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-sm font-bold text-foreground">{fullName}</p>
              {isSelf && (
                <Badge variant="outline" className="text-[10px]">
                  You
                </Badge>
              )}
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  user.isActive
                    ? 'bg-success/12 text-success'
                    : 'bg-destructive/15 text-destructive'
                }`}
              >
                {user.isActive ? 'Active' : 'Suspended'}
              </span>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              @{user.username} • {user.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {user.roles.map((r) => (
              <Badge
                key={r.slug}
                variant={r.slug === 'admin' ? 'default' : 'secondary'}
                className="text-[11px]"
              >
                {r.name}
              </Badge>
            ))}
            {user.roles.length === 0 && (
              <Badge variant="outline" className="text-[11px] text-muted-foreground">
                No role
              </Badge>
            )}
          </div>
          <Button
            type="button"
            variant={editing ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => {
              setSelectedSlugs(currentSlugs);
              setEditing((v) => !v);
            }}
          >
            {editing ? 'Close' : 'Change Roles'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSelf || savingStatus}
            title={isSelf ? 'You cannot suspend your own account' : undefined}
            onClick={() => void onToggleStatus(user.id, !user.isActive)}
          >
            {user.isActive ? (
              <>
                <UserX className="mr-1.5 size-3.5 text-destructive" />
                Suspend
              </>
            ) : (
              <>
                <UserCheck className="mr-1.5 size-3.5 text-success" />
                Activate
              </>
            )}
          </Button>
        </div>
      </div>

      {editing && (
        <div className="mt-4 border-t border-border pt-3">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">
            Assign roles for {fullName} (select one or more):
          </p>
          <div className="flex flex-wrap gap-2">
            {allRoles.map((r) => {
              const active = selectedSlugs.includes(r.slug);
              const lockAdmin = isSelf && r.slug === 'admin';
              return (
                <button
                  key={r.slug}
                  type="button"
                  disabled={lockAdmin}
                  onClick={() => toggleSlug(r.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-brand bg-tint font-semibold text-brand'
                      : 'border-border bg-surface-2 text-foreground hover:bg-surface-2/80'
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {active && <Check className="size-3.5" />}
                  <span>{r.name}</span>
                  <span className="text-[10px] text-muted-foreground">({r.rank})</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-end gap-2">
            <Button
              type="button"
              size="sm"
              disabled={!dirty || selectedSlugs.length === 0 || savingRoles}
              onClick={async () => {
                await onSaveRoles(user.id, selectedSlugs);
                setEditing(false);
              }}
            >
              {savingRoles ? 'Saving...' : 'Save Roles'}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

function RolePermissionsCard({
  role,
  allPermissions,
  onSave,
  saving,
}: {
  role: AdminRoleRbac;
  allPermissions: { key: string; module: string; description: string }[];
  onSave: (slug: string, permissionKeys: string[]) => Promise<void>;
  saving: boolean;
}) {
  const [keys, setKeys] = useState<string[]>(role.permissionKeys);
  const dirty = !sameSet(keys, role.permissionKeys);

  const toggle = (key: string) => {
    setKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  return (
    <Card className="border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-foreground">{role.name}</h3>
            <Badge variant="outline" className="text-[10px]">
              {role.slug} • rank {role.rank}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {role.userCount} {role.userCount === 1 ? 'user' : 'users'}
            </span>
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          disabled={!dirty || saving}
          onClick={() => void onSave(role.slug, keys)}
        >
          {saving ? 'Saving...' : 'Save Permissions'}
        </Button>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {allPermissions.map((perm) => {
          const active = keys.includes(perm.key);
          const locked = role.slug === 'admin' && perm.key === 'admin:access';
          return (
            <button
              key={perm.key}
              type="button"
              disabled={locked}
              onClick={() => toggle(perm.key)}
              className={`flex items-start gap-2 rounded-lg border p-2.5 text-left transition-colors ${
                active
                  ? 'border-brand bg-tint text-foreground'
                  : 'border-border bg-surface-2/60 text-muted-foreground hover:text-foreground'
              } disabled:cursor-not-allowed disabled:opacity-65`}
            >
              <span
                className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border ${
                  active ? 'border-brand bg-primary text-primary-foreground' : 'border-border'
                }`}
              >
                {active && <Check className="size-3" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold">{perm.key}</span>
                {perm.description && (
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    {perm.description}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

function OnboardUserCard({
  allRoles,
  onCreate,
  onClose,
  creating,
}: {
  allRoles: AdminRoleRbac[];
  onCreate: (input: {
    email: string;
    firstName?: string;
    lastName?: string;
    roleSlugs: string[];
  }) => Promise<boolean>;
  onClose: () => void;
  creating: boolean;
}) {
  const defaultRoleSlug = allRoles.some((r) => r.slug === 'bronze')
    ? 'bronze'
    : (allRoles[0]?.slug ?? 'default');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([defaultRoleSlug]);

  const toggleSlug = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || selectedSlugs.length === 0) return;
    const ok = await onCreate({
      email: email.trim(),
      firstName: firstName.trim() || undefined,
      lastName: lastName.trim() || undefined,
      roleSlugs: selectedSlugs,
    });
    if (ok) {
      setEmail('');
      setFirstName('');
      setLastName('');
    }
  };

  return (
    <Card className="border-brand/30 bg-card p-4">
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-foreground">Pre-onboard User</h3>
            <p className="text-xs text-muted-foreground">
              Add a user by email and assign their role before they sign in. Google OAuth will
              auto-link and fill missing profile details on first login.
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="onboard-email" className="text-xs">
              Email *
            </Label>
            <Input
              id="onboard-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@gmail.com"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="onboard-first-name" className="text-xs">
              First Name (optional)
            </Label>
            <Input
              id="onboard-first-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Auto-filled on Google login"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="onboard-last-name" className="text-xs">
              Last Name (optional)
            </Label>
            <Input
              id="onboard-last-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Optional"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs">Assign Roles *</Label>
          <div className="flex flex-wrap gap-2">
            {allRoles.map((r) => {
              const active = selectedSlugs.includes(r.slug);
              return (
                <button
                  key={r.slug}
                  type="button"
                  onClick={() => toggleSlug(r.slug)}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors ${
                    active
                      ? 'border-brand bg-tint font-bold text-brand'
                      : 'border-border bg-surface-2 font-medium text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {active && <Check className="size-3" />}
                  {r.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={creating || !email.trim() || selectedSlugs.length === 0}
          >
            <UserPlus className="mr-1.5 size-3.5" />
            {creating ? 'Onboarding...' : 'Onboard User'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function AdminUsersPage() {
  const session = useAuthSession();
  const { data: usersData, isLoading: usersLoading } = useAdminUsers();
  const { data: rbacData, isLoading: rbacLoading } = useAdminRbac();
  const { createUser, updateUserRoles, updateUserStatus, updateRolePermissions, createRole } =
    useAdminRbacMutations();

  const [subTab, setSubTab] = useState<'users' | 'roles'>('users');
  const [onboarding, setOnboarding] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const users = useMemo(() => usersData?.users ?? [], [usersData?.users]);
  const allRoles = useMemo(() => rbacData?.roles ?? [], [rbacData?.roles]);
  const allPermissions = useMemo(() => rbacData?.permissions ?? [], [rbacData?.permissions]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && !u.roles.some((r) => r.slug === roleFilter)) return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const handleCreateUser = async (input: {
    email: string;
    firstName?: string;
    lastName?: string;
    roleSlugs: string[];
  }): Promise<boolean> => {
    try {
      await createUser.mutateAsync(input);
      toast.success(`Onboarded ${input.email}`);
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to onboard user');
      return false;
    }
  };

  const handleSaveRoles = async (userId: string, roleSlugs: string[]) => {
    try {
      await updateUserRoles.mutateAsync({ userId, roleSlugs });
      toast.success('User roles updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update roles');
    }
  };

  const handleToggleStatus = async (userId: string, isActive: boolean) => {
    try {
      await updateUserStatus.mutateAsync({ userId, isActive });
      toast.success(isActive ? 'User activated' : 'User suspended');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleSavePermissions = async (slug: string, permissionKeys: string[]) => {
    try {
      await updateRolePermissions.mutateAsync({ slug, permissionKeys });
      toast.success(`Permissions updated for ${slug}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update permissions');
    }
  };

  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleSlug, setNewRoleSlug] = useState('');
  const [creatingRole, setCreatingRole] = useState(false);

  /**
   * Creates a role with nothing attached.
   *
   * A new role opens nothing until a course or channel lists it, which is the
   * point: it is how one course is sold on its own rather than to everyone at
   * a tier. Permissions are granted afterwards, on its own card.
   */
  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newRoleName.trim();
    const slug = newRoleSlug.trim() || slugify(name);
    if (!name || !slug) return;
    try {
      await createRole.mutateAsync({ name, slug });
      toast.success(`Role "${name}" created`);
      setNewRoleName('');
      setNewRoleSlug('');
      setCreatingRole(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create the role');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-foreground">
            User, Role &amp; Permission Manager
          </h2>
          <p className="text-xs text-muted-foreground">
            Escalate users from Default to Bronze–Diamond, assign Support/Admin roles, and configure
            role permissions.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={subTab === 'users' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSubTab('users')}
          >
            <Users className="mr-1.5 size-3.5" />
            Users ({users.length})
          </Button>
          <Button
            type="button"
            variant={subTab === 'roles' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSubTab('roles')}
          >
            <KeyRound className="mr-1.5 size-3.5" />
            Roles &amp; Permissions ({allRoles.length})
          </Button>
        </div>
      </div>

      {subTab === 'users' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users by name, username, or email..."
                className="pl-9"
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant={onboarding ? 'outline' : 'default'}
              onClick={() => setOnboarding((v) => !v)}
            >
              <UserPlus className="mr-1.5 size-3.5" />
              {onboarding ? 'Close' : 'Onboard User'}
            </Button>
          </div>

          {onboarding && (
            <OnboardUserCard
              allRoles={allRoles}
              onCreate={handleCreateUser}
              onClose={() => setOnboarding(false)}
              creating={createUser.isPending}
            />
          )}

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setRoleFilter('all')}
              className={`h-8 rounded-full border px-3 text-xs ${
                roleFilter === 'all'
                  ? 'border-brand bg-tint font-bold text-brand'
                  : 'border-border bg-surface-2 font-medium text-foreground'
              }`}
            >
              All
            </button>
            {allRoles.map((r) => (
              <button
                key={r.slug}
                type="button"
                onClick={() => setRoleFilter(r.slug)}
                className={`h-8 rounded-full border px-3 text-xs ${
                  roleFilter === r.slug
                    ? 'border-brand bg-tint font-bold text-brand'
                    : 'border-border bg-surface-2 font-medium text-foreground'
                }`}
              >
                {r.name}
              </button>
            ))}
          </div>

          {usersLoading || rbacLoading ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">Loading users...</Card>
          ) : filteredUsers.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">
              No users match the current filter.
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  allRoles={allRoles}
                  isSelf={session?.user.id === user.id}
                  onSaveRoles={handleSaveRoles}
                  onToggleStatus={handleToggleStatus}
                  savingRoles={updateUserRoles.isPending}
                  savingStatus={updateUserStatus.isPending}
                />
              ))}
            </div>
          )}
        </div>
      ) : rbacLoading ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Loading roles &amp; permissions...
        </Card>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              A role opens whatever courses and channels list it. Create one per thing you sell,
              rather than sharing one across everything at a price.
            </p>
            {!creatingRole && (
              <Button
                type="button"
                size="sm"
                className="gap-2"
                onClick={() => setCreatingRole(true)}
              >
                <Plus className="size-4" />
                New role
              </Button>
            )}
          </div>

          {creatingRole && (
            <Card className="p-4">
              <form onSubmit={handleCreateRole} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="new-role-name">Name</Label>
                    <Input
                      id="new-role-name"
                      value={newRoleName}
                      onChange={(e) => setNewRoleName(e.target.value)}
                      placeholder="2-Day Blouse Masterclass"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="new-role-slug">Slug</Label>
                    <Input
                      id="new-role-slug"
                      value={newRoleSlug}
                      onChange={(e) => setNewRoleSlug(e.target.value.toLowerCase())}
                      placeholder={slugify(newRoleName) || 'blouse-masterclass'}
                      className="font-mono"
                    />
                    <p className="text-xs text-muted-foreground">
                      Left blank, it follows the name.
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  The role starts with no permissions and opens nothing. Tick its permissions below
                  once it exists, and list it on the course it is sold with.
                </p>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCreatingRole(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={createRole.isPending}>
                    {createRole.isPending ? 'Creating…' : 'Create role'}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {allRoles.map((role) => (
            <RolePermissionsCard
              key={`${role.slug}-${role.permissionKeys.join(',')}`}
              role={role}
              allPermissions={allPermissions}
              onSave={handleSavePermissions}
              saving={updateRolePermissions.isPending}
            />
          ))}
          {allRoles.length === 0 && (
            <Card className="flex flex-col items-center gap-2 p-8 text-center text-sm text-muted-foreground">
              <Shield className="size-6 text-muted-foreground" />
              No roles found.
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
