import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useMyProfile, useUpdateMyProfile } from '@/hooks/useProfile';

export const Route = createFileRoute('/account')({
  head: () => ({ meta: [{ title: 'My Account — Svarakshiya Institute of Fashion Academy' }] }),
  component: AccountPage,
});

type EditingField = 'name' | 'bio' | null;

function AccountPage() {
  const { data, isLoading } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const [editing, setEditing] = useState<EditingField>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [bio, setBio] = useState('');

  const profile = data?.profile;
  const fullName = profile ? [profile.firstName, profile.lastName].filter(Boolean).join(' ') : '';

  const openName = () => {
    setFirstName(profile?.firstName ?? '');
    setLastName(profile?.lastName ?? '');
    setEditing('name');
  };

  const openBio = () => {
    setBio(profile?.bio ?? '');
    setEditing('bio');
  };

  const handleSaveName = async () => {
    const trimmed = firstName.trim();
    if (!trimmed) {
      toast.error('First name cannot be empty');
      return;
    }
    try {
      await updateProfile.mutateAsync({ firstName: trimmed, lastName: lastName.trim() || null });
      toast.success('Name updated');
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save your name');
    }
  };

  const handleSaveBio = async () => {
    try {
      await updateProfile.mutateAsync({ bio: bio.trim() || null });
      toast.success('About you updated');
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save your description');
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <span>Account</span>
        <span className="px-2">›</span>
        <span className="text-foreground">Personal details</span>
      </nav>
      <h1 className="mt-2 text-3xl font-bold text-foreground">Personal details</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="divide-y divide-border rounded-xl border border-border bg-card">
          {isLoading && !profile ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-56" />
            </div>
          ) : (
            <>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-muted-foreground">Name</h2>
                    {editing !== 'name' && (
                      <p className="mt-1 text-base font-medium text-foreground">
                        {fullName || 'Not set'}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="text-sm font-semibold text-brand hover:underline"
                    onClick={() => (editing === 'name' ? setEditing(null) : openName())}
                  >
                    {editing === 'name' ? 'Cancel' : 'Edit'}
                  </button>
                </div>

                {editing === 'name' && (
                  <div className="mt-4 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="account-first-name">First Name</Label>
                        <Input
                          id="account-first-name"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          maxLength={50}
                          required
                          placeholder="Saranya"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="account-last-name">Last Name</Label>
                        <Input
                          id="account-last-name"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          maxLength={50}
                          placeholder="Rambhilash"
                        />
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleSaveName}
                      disabled={updateProfile.isPending}
                    >
                      {updateProfile.isPending ? 'Saving...' : 'Save'}
                    </Button>
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-muted-foreground">About you</h2>
                    {editing !== 'bio' && (
                      <p className="mt-1 whitespace-pre-line text-base text-foreground">
                        {profile?.bio || 'Add description'}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="text-sm font-semibold text-brand hover:underline"
                    onClick={() => (editing === 'bio' ? setEditing(null) : openBio())}
                  >
                    {editing === 'bio' ? 'Cancel' : 'Edit'}
                  </button>
                </div>

                {editing === 'bio' && (
                  <div className="mt-4 space-y-4">
                    <Label htmlFor="account-bio" className="sr-only">
                      About you
                    </Label>
                    <Textarea
                      id="account-bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      maxLength={2000}
                      rows={5}
                      placeholder="Add description"
                    />
                    <p className="text-xs text-muted-foreground">{bio.length}/2000</p>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleSaveBio}
                      disabled={updateProfile.isPending}
                    >
                      {updateProfile.isPending ? 'Saving...' : 'Save'}
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        <aside className="h-fit rounded-xl border border-border bg-card p-6">
          <span className="flex size-9 items-center justify-center rounded-full bg-tint text-sm font-bold text-brand">
            ?
          </span>
          <h2 className="mt-4 text-base font-bold text-foreground">Personal details</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Add your personal information here so we can get to know you better. Your name and the
            &lsquo;about you&rsquo; section are what other learners see on your posts.
          </p>
        </aside>
      </div>
    </main>
  );
}
