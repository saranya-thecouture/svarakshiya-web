import { ChevronDown, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface Props<T extends string> {
  label: string;
  title: string;
  options: T[];
  selected: T[];
  onApply: (next: T[]) => void;
  searchable?: boolean;
}

export function FilterModal<T extends string>({
  label,
  title,
  options,
  selected,
  onApply,
  searchable,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<T[]>(selected);
  const [query, setQuery] = useState('');
  const visible = options.filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()));
  const allSelected = draft.length === options.length;
  const active = selected.length > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          setDraft(selected);
          setQuery('');
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors ${active ? 'border-brand bg-tint font-bold text-brand' : 'border-border bg-surface-2 font-medium text-foreground hover:border-brand/40'}`}
        >
          {label}
          {active && <span className="tabular-nums">({selected.length})</span>}
          <ChevronDown className="size-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="w-[92vw] max-w-md rounded-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {searchable && (
          <label className="flex h-10 items-center gap-2 rounded-lg bg-surface-2 px-3">
            <Search className="size-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search programs..."
              className="w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
            />
          </label>
        )}
        <div className="border-y border-dashed border-border py-1">
          <label className="flex cursor-pointer items-center gap-3 py-2.5 text-sm font-bold">
            <Checkbox
              checked={allSelected}
              onCheckedChange={(c) => setDraft(c ? [...options] : [])}
            />
            Select All
          </label>
          {visible.map((o) => (
            <label
              key={o}
              className="flex cursor-pointer items-center gap-3 border-t border-dashed border-border py-2.5 text-sm"
            >
              <Checkbox
                checked={draft.includes(o)}
                onCheckedChange={(c) => setDraft((d) => (c ? [...d, o] : d.filter((x) => x !== o)))}
              />
              {o}
            </label>
          ))}
          {visible.length === 0 && (
            <p className="py-3 text-sm text-muted-foreground">No programs match.</p>
          )}
        </div>
        <DialogFooter className="flex-row justify-between gap-2 sm:justify-between">
          <Button variant="ghost" onClick={() => setDraft([])}>
            Clear
          </Button>
          <Button
            onClick={() => {
              onApply(draft);
              setOpen(false);
            }}
          >
            Apply Filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
