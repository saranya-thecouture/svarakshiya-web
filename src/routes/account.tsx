import { createFileRoute } from '@tanstack/react-router';
import {
  Calendar,
  Camera,
  FileText,
  Loader2,
  MapPin,
  Pencil,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  COUNTRIES,
  findLocationByCity,
  getCitiesForSelection,
  getStatesForCountry,
} from '@/data/locations';
import {
  useMyProfile,
  useUpdateMyProfile,
  useUploadAvatar,
  type GenderOption,
} from '@/hooks/useProfile';

export const Route = createFileRoute('/account')({
  head: () => ({ meta: [{ title: 'My Account — Svarakshiya Institute of Fashion Technology' }] }),
  component: AccountPage,
});

type EditingField = 'name' | 'bio' | 'birthday' | 'gender' | 'location' | null;

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

function formatBirthdayDisplay(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function ProfileCompletionAvatar({
  avatarUrl,
  initials,
  fullName,
  percent,
  uploading,
  onPickFile,
  onRemove,
}: {
  avatarUrl: string | null;
  initials: string;
  fullName: string;
  percent: number;
  uploading: boolean;
  onPickFile: () => void;
  onRemove: () => void;
}) {
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const clamped = Math.max(0, Math.min(100, percent));
  const size = 116;
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const isComplete = clamped >= 100;
  const showAvatar = Boolean(avatarUrl && failedAvatarUrl !== avatarUrl);

  return (
    <div className="flex flex-col items-center rounded-xl border border-border bg-card p-6 text-center">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            className="stroke-surface-2"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`transition-all duration-500 ${isComplete ? 'stroke-success' : 'stroke-brand'}`}
          />
        </svg>

        <div className="absolute flex size-24 items-center justify-center overflow-hidden rounded-full bg-tint text-xl font-bold text-brand">
          {showAvatar && avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName || 'Profile picture'}
              onError={() => setFailedAvatarUrl(avatarUrl)}
              className="size-full object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <button
          type="button"
          aria-label="Upload profile picture"
          disabled={uploading}
          onClick={onPickFile}
          className="absolute bottom-1 right-1 flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:bg-surface-2 disabled:opacity-60"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
        </button>
      </div>

      <span
        className={`mt-3 rounded-full px-3 py-0.5 text-xs font-bold tabular-nums ${
          isComplete ? 'bg-success/12 text-success' : 'bg-tint text-brand'
        }`}
      >
        {clamped}% Profile Complete
      </span>

      <p className="mt-2 text-xs text-muted-foreground">
        {isComplete
          ? 'Your personal details are complete.'
          : 'Complete your photo, birthday, gender, and location to reach 100%.'}
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={onPickFile}>
          {uploading ? 'Uploading...' : avatarUrl ? 'Change photo' : 'Upload photo'}
        </Button>
        {avatarUrl && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={uploading}
            onClick={onRemove}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="mr-1 size-3.5" />
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}

function AccountPage() {
  const { data, isLoading } = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const uploadAvatar = useUploadAvatar();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editing, setEditing] = useState<EditingField>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [bio, setBio] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<GenderOption | ''>('');
  const [countryVal, setCountryVal] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [cityVal, setCityVal] = useState('');

  const profile = data?.profile;
  const fullName = profile ? [profile.firstName, profile.lastName].filter(Boolean).join(' ') : '';
  const initials =
    `${profile?.firstName?.trim()[0] ?? ''}${profile?.lastName?.trim()[0] ?? ''}`.toUpperCase() ||
    'U';
  const todayIso = new Date().toISOString().slice(0, 10);

  const openName = () => {
    setFirstName(profile?.firstName ?? '');
    setLastName(profile?.lastName ?? '');
    setEditing('name');
  };

  const openBio = () => {
    setBio(profile?.bio ?? '');
    setEditing('bio');
  };

  const openBirthday = () => {
    setDateOfBirth(profile?.dateOfBirth ?? '');
    setEditing('birthday');
  };

  const openGender = () => {
    setGender(profile?.gender ?? '');
    setEditing('gender');
  };

  const openLocation = () => {
    setCountryVal(profile?.country ?? '');
    setStateVal(profile?.state ?? '');
    setCityVal(profile?.city ?? '');
    setEditing('location');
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

  const handleSaveBirthday = async () => {
    try {
      await updateProfile.mutateAsync({ dateOfBirth: dateOfBirth || null });
      toast.success('Birthday updated');
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save birthday');
    }
  };

  const handleSaveGender = async () => {
    if (!gender) {
      toast.error('Please select a gender');
      return;
    }
    try {
      await updateProfile.mutateAsync({ gender });
      toast.success('Gender updated');
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save gender');
    }
  };

  const handleCitySelect = (nextCity: string) => {
    setCityVal(nextCity);
    const match = findLocationByCity(nextCity);
    if (match) {
      setStateVal(match.state);
      setCountryVal(match.country);
    }
  };

  const handleSaveLocation = async () => {
    if (!cityVal || !stateVal || !countryVal) {
      toast.error('Please select city, state, and country');
      return;
    }
    try {
      await updateProfile.mutateAsync({
        city: cityVal,
        state: stateVal,
        country: countryVal,
      });
      toast.success('Location updated');
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save location');
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast.error('Please select a JPG, PNG, WebP, or GIF image');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error('Profile picture must be 5 MB or smaller');
      return;
    }
    try {
      await uploadAvatar.mutateAsync(file);
      toast.success('Profile picture updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload profile picture');
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      await updateProfile.mutateAsync({ avatarKey: null });
      toast.success('Profile picture removed');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not remove profile picture');
    }
  };

  const statesForCountry = getStatesForCountry(countryVal || null);
  const cityEntries = getCitiesForSelection(countryVal || null, stateVal || null);
  const locationDisplay = [profile?.city, profile?.state, profile?.country]
    .filter(Boolean)
    .join(', ');

  return (
    <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <span>Account</span>
        <span className="px-2">›</span>
        <span className="text-foreground">Personal details</span>
      </nav>
      <div className="mt-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Personal details</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your identity, personal information, and profile picture.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleAvatarChange}
        className="hidden"
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {isLoading && !profile ? (
            <div className="space-y-3 rounded-xl border border-border bg-card p-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <>
              {/* Identity & Bio */}
              <section className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="border-b border-border bg-surface-2/40 px-6 py-4">
                  <h2 className="text-base font-bold text-foreground">Identity &amp; Bio</h2>
                  <p className="text-xs text-muted-foreground">
                    Your display name and introduction shown across courses and community.
                  </p>
                </div>

                <div className="divide-y divide-border">
                  {/* Name */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-brand">
                          <User className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-foreground">Full Name</h3>
                          <p className="text-xs text-muted-foreground">
                            Used on certificates, community posts, and messages.
                          </p>
                          {editing !== 'name' && (
                            <p className="mt-2 text-sm font-semibold text-foreground">
                              {fullName || (
                                <span className="font-normal text-muted-foreground">Not set</span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="shrink-0 text-brand hover:text-brand"
                        onClick={() => (editing === 'name' ? setEditing(null) : openName())}
                      >
                        {editing === 'name' ? (
                          'Cancel'
                        ) : (
                          <>
                            <Pencil className="mr-1.5 size-3.5" />
                            Edit
                          </>
                        )}
                      </Button>
                    </div>

                    {editing === 'name' && (
                      <div className="mt-4 space-y-4 sm:pl-12">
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
                              placeholder="The Couture"
                            />
                          </div>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSaveName}
                          disabled={updateProfile.isPending}
                        >
                          {updateProfile.isPending ? 'Saving...' : 'Save changes'}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* About you / Bio */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-brand">
                          <FileText className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-foreground">About You</h3>
                          <p className="text-xs text-muted-foreground">
                            A short bio about your tailoring background, boutique, or goals.
                          </p>
                          {editing !== 'bio' && (
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground">
                              {profile?.bio || (
                                <span className="italic text-muted-foreground">
                                  No bio added yet — tell fellow learners about yourself.
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="shrink-0 text-brand hover:text-brand"
                        onClick={() => (editing === 'bio' ? setEditing(null) : openBio())}
                      >
                        {editing === 'bio' ? (
                          'Cancel'
                        ) : (
                          <>
                            <Pencil className="mr-1.5 size-3.5" />
                            Edit
                          </>
                        )}
                      </Button>
                    </div>

                    {editing === 'bio' && (
                      <div className="mt-4 space-y-3 sm:pl-12">
                        <Label htmlFor="account-bio" className="sr-only">
                          About you
                        </Label>
                        <Textarea
                          id="account-bio"
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          maxLength={2000}
                          rows={4}
                          placeholder="Share your sewing journey, specialization, or boutique name..."
                        />
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {bio.length}/2000 characters
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            onClick={handleSaveBio}
                            disabled={updateProfile.isPending}
                          >
                            {updateProfile.isPending ? 'Saving...' : 'Save changes'}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Personal Information */}
              <section className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="border-b border-border bg-surface-2/40 px-6 py-4">
                  <h2 className="text-base font-bold text-foreground">Personal Information</h2>
                  <p className="text-xs text-muted-foreground">
                    Demographic and location details used to personalize your academy experience.
                  </p>
                </div>

                <div className="divide-y divide-border">
                  {/* Birthday (Age auto-calculated on backend and hidden from user) */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-brand">
                          <Calendar className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-foreground">Date of Birth</h3>
                          <p className="text-xs text-muted-foreground">
                            Used for learner milestones and kept private to your account.
                          </p>
                          {editing !== 'birthday' && (
                            <p className="mt-2 text-sm font-semibold text-foreground">
                              {formatBirthdayDisplay(profile?.dateOfBirth) || (
                                <span className="font-normal italic text-muted-foreground">
                                  Not set
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="shrink-0 text-brand hover:text-brand"
                        onClick={() => (editing === 'birthday' ? setEditing(null) : openBirthday())}
                      >
                        {editing === 'birthday' ? (
                          'Cancel'
                        ) : (
                          <>
                            <Pencil className="mr-1.5 size-3.5" />
                            Edit
                          </>
                        )}
                      </Button>
                    </div>

                    {editing === 'birthday' && (
                      <div className="mt-4 space-y-4 sm:pl-12">
                        <div className="max-w-xs space-y-1.5">
                          <Label htmlFor="account-birthday">Birthday</Label>
                          <Input
                            id="account-birthday"
                            type="date"
                            min="1900-01-01"
                            max={todayIso}
                            value={dateOfBirth}
                            onChange={(e) => setDateOfBirth(e.target.value)}
                          />
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSaveBirthday}
                          disabled={updateProfile.isPending}
                        >
                          {updateProfile.isPending ? 'Saving...' : 'Save changes'}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Gender* */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-brand">
                          <UserCheck className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-foreground">
                            Gender <span className="text-destructive">*</span>
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Required for learner profile records.
                          </p>
                          {editing !== 'gender' && (
                            <p className="mt-2 text-sm font-semibold text-foreground">
                              {profile?.gender || (
                                <span className="font-normal italic text-muted-foreground">
                                  Not set
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="shrink-0 text-brand hover:text-brand"
                        onClick={() => (editing === 'gender' ? setEditing(null) : openGender())}
                      >
                        {editing === 'gender' ? (
                          'Cancel'
                        ) : (
                          <>
                            <Pencil className="mr-1.5 size-3.5" />
                            Edit
                          </>
                        )}
                      </Button>
                    </div>

                    {editing === 'gender' && (
                      <div className="mt-4 space-y-4 sm:pl-12">
                        <div className="max-w-xs space-y-1.5">
                          <Label htmlFor="account-gender">Gender</Label>
                          <Select
                            value={gender}
                            onValueChange={(v) => setGender(v as GenderOption)}
                          >
                            <SelectTrigger id="account-gender">
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Male">Male</SelectItem>
                              <SelectItem value="Female">Female</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSaveGender}
                          disabled={updateProfile.isPending}
                        >
                          {updateProfile.isPending ? 'Saving...' : 'Save changes'}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* City*, State* & Country* */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-brand">
                          <MapPin className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-foreground">
                            Location <span className="text-destructive">*</span>
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Select your city directly to autofill state and country.
                          </p>
                          {editing !== 'location' && (
                            <p className="mt-2 text-sm font-semibold text-foreground">
                              {locationDisplay || (
                                <span className="font-normal italic text-muted-foreground">
                                  Not set
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="shrink-0 text-brand hover:text-brand"
                        onClick={() => (editing === 'location' ? setEditing(null) : openLocation())}
                      >
                        {editing === 'location' ? (
                          'Cancel'
                        ) : (
                          <>
                            <Pencil className="mr-1.5 size-3.5" />
                            Edit
                          </>
                        )}
                      </Button>
                    </div>

                    {editing === 'location' && (
                      <div className="mt-4 space-y-4 sm:pl-12">
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div className="space-y-1.5">
                            <Label htmlFor="account-city">
                              City <span className="text-destructive">*</span>
                            </Label>
                            <Select value={cityVal} onValueChange={handleCitySelect}>
                              <SelectTrigger id="account-city">
                                <SelectValue placeholder="Select city" />
                              </SelectTrigger>
                              <SelectContent>
                                {cityEntries.map((entry) => (
                                  <SelectItem
                                    key={`${entry.city}-${entry.state}-${entry.country}`}
                                    value={entry.city}
                                  >
                                    {entry.city}
                                  </SelectItem>
                                ))}
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="account-state">
                              State <span className="text-destructive">*</span>
                            </Label>
                            <Select
                              value={stateVal}
                              onValueChange={(nextState) => {
                                setStateVal(nextState);
                                if (nextState !== 'Other') {
                                  const sample = getCitiesForSelection(
                                    countryVal || null,
                                    nextState,
                                  )[0];
                                  if (sample && !countryVal) setCountryVal(sample.country);
                                }
                              }}
                            >
                              <SelectTrigger id="account-state">
                                <SelectValue placeholder="Select state" />
                              </SelectTrigger>
                              <SelectContent>
                                {statesForCountry.map((s) => (
                                  <SelectItem key={s} value={s}>
                                    {s}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="account-country">
                              Country <span className="text-destructive">*</span>
                            </Label>
                            <Select
                              value={countryVal}
                              onValueChange={(nextCountry) => {
                                setCountryVal(nextCountry);
                                setStateVal('');
                                setCityVal('');
                              }}
                            >
                              <SelectTrigger id="account-country">
                                <SelectValue placeholder="Select country" />
                              </SelectTrigger>
                              <SelectContent>
                                {COUNTRIES.map((c) => (
                                  <SelectItem key={c} value={c}>
                                    {c}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSaveLocation}
                          disabled={updateProfile.isPending}
                        >
                          {updateProfile.isPending ? 'Saving...' : 'Save changes'}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}
        </div>

        <aside className="space-y-4">
          <ProfileCompletionAvatar
            avatarUrl={profile?.avatarUrl ?? null}
            initials={initials}
            fullName={fullName}
            percent={profile?.completionPercent ?? 0}
            uploading={uploadAvatar.isPending || updateProfile.isPending}
            onPickFile={() => fileInputRef.current?.click()}
            onRemove={() => void handleRemoveAvatar()}
          />
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-sm font-semibold text-foreground">Account</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="font-medium text-foreground">{data?.user.email ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Username</dt>
                <dd className="font-medium text-foreground">{data?.user.username ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Tier</dt>
                <dd className="font-medium text-foreground">
                  {data?.roles.map((r) => r.name).join(', ') || '—'}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </main>
  );
}
