import 'flag-icons/css/flag-icons.min.css';
import { useMemo } from 'react';
import type { CountryCode } from 'libphonenumber-js';
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from 'libphonenumber-js';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

/**
 * Country picker plus national number, for learners anywhere.
 *
 * The country list and the valid national-number lengths both come from
 * libphonenumber's metadata rather than a hand-kept list, so every country is
 * offered and each is checked against its own rules. Flags are SVGs from
 * flag-icons, because emoji flags render as two plain letters on Windows.
 *
 * The trigger stays narrow — flag and dial code only — while the open list
 * shows full country names, which a native <select> cannot do.
 *
 * value and onChange speak E.164 ('+919876543210'), the form the API stores, so
 * a parent only ever handles the one canonical spelling.
 */

const REGION_NAMES =
  typeof Intl !== 'undefined' && 'DisplayNames' in Intl
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

function Flag({ country, className }: { country: string; className?: string }) {
  return (
    <span
      className={cn(`fi fi-${country.toLowerCase()}`, 'rounded-xs', className)}
      aria-hidden="true"
    />
  );
}

/** Splits an E.164 number into the two controls. */
function splitE164(value: string, fallback: CountryCode) {
  const parsed = value ? parsePhoneNumberFromString(value) : null;
  if (parsed?.country) return { country: parsed.country, national: parsed.nationalNumber };
  // Half-typed, or a country libphonenumber cannot name yet: keep the digits.
  return { country: fallback, national: value.replace(/^\+\d*/, '') };
}

export interface PhoneInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (e164: string) => void;
  optional?: boolean;
  error?: string;
  defaultCountry?: CountryCode;
  className?: string;
}

export function PhoneInput({
  id,
  label,
  value,
  onChange,
  optional,
  error,
  defaultCountry = 'IN',
  className,
}: PhoneInputProps) {
  const countries = useMemo(
    () =>
      getCountries()
        .map((code) => ({
          code,
          name: REGION_NAMES?.of(code) ?? code,
          dial: `+${getCountryCallingCode(code)}`,
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );

  const { country, national } = splitE164(value, defaultCountry);

  const emit = (nextCountry: CountryCode, nextNational: string) => {
    const digits = nextNational.replace(/\D/g, '');
    onChange(digits ? `+${getCountryCallingCode(nextCountry)}${digits}` : '');
  };

  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-1.5 flex items-center gap-1.5 text-sm">
        {label}
        {optional && <span className="text-xs font-normal text-muted-foreground">(optional)</span>}
      </Label>
      <div className="flex gap-2">
        <Select value={country} onValueChange={(next) => emit(next as CountryCode, national)}>
          <SelectTrigger
            aria-label="Country calling code"
            className="h-10 w-[5.75rem] shrink-0 rounded-lg bg-background px-2"
          >
            <SelectValue>
              <span className="flex items-center gap-1.5">
                <Flag country={country} />
                <span className="text-sm">{`+${getCountryCallingCode(country)}`}</span>
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {countries.map((c) => (
              <SelectItem key={c.code} value={c.code}>
                <span className="flex items-center gap-2">
                  <Flag country={c.code} />
                  <span>{c.name}</span>
                  <span className="text-muted-foreground">{c.dial}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          aria-invalid={!!error}
          className="h-10 min-w-0 flex-1 rounded-lg bg-background"
          placeholder="98765 43210"
          value={national}
          onChange={(e) => emit(country, e.target.value)}
        />
      </div>
      {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

/** True when the number is dialable in its own country. Empty counts as valid. */
export function isPhoneComplete(e164: string): boolean {
  if (!e164) return true;
  return parsePhoneNumberFromString(e164)?.isValid() ?? false;
}
