import type { InputHTMLAttributes } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { FieldError } from './AuthCard';

export function AuthField({
  id,
  label,
  optional,
  error,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 flex items-center gap-1.5 text-sm">
        {label}
        {optional && <span className="text-xs font-normal text-muted-foreground">(optional)</span>}
      </Label>
      <Input
        id={id}
        aria-invalid={!!error}
        className={cn('h-11 rounded-lg bg-background', className)}
        {...props}
      />
      <FieldError message={error} />
    </div>
  );
}
