import { ChevronDown, ChevronUp, Hash, X } from 'lucide-react';
import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { ChannelGroup } from '@/data/community';

interface SelectedChip {
  key: string;
  label: string;
  count?: number;
  onRemove: () => void;
}

/**
 * Hierarchical section/channel multiselect dropdown with collapsible groups and auto-trimmed chips.
 */
export function ChannelMultiSelect({
  groups,
  selectedIds,
  onChange,
}: {
  groups: ChannelGroup[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.map((g) => [g.id, true])),
  );

  const allChannelIds = groups.flatMap((g) => g.channels.map((c) => c.id));
  const allSelected =
    allChannelIds.length > 0 && allChannelIds.every((id) => selectedIds.includes(id));
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggleAll = () => {
    if (allSelected) {
      onChange(allChannelIds[0] ? [allChannelIds[0]] : []);
    } else {
      onChange(allChannelIds);
    }
  };

  const toggleGroup = (group: ChannelGroup) => {
    const groupIds = group.channels.map((c) => c.id);
    const groupAllSelected = groupIds.every((id) => selectedIds.includes(id));
    if (groupAllSelected) {
      const remaining = selectedIds.filter((id) => !groupIds.includes(id));
      onChange(remaining.length > 0 ? remaining : selectedIds);
    } else {
      onChange(Array.from(new Set([...selectedIds, ...groupIds])));
    }
  };

  const toggleChannel = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 1) return;
      onChange(selectedIds.filter((x) => x !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  // Build compact chips: collapse a section into 1 chip if all its channels (>=2) are selected
  const chips: SelectedChip[] = [];
  for (const g of groups) {
    const gIds = g.channels.map((c) => c.id);
    const selectedInGroup = g.channels.filter((c) => selectedIds.includes(c.id));
    if (g.channels.length > 1 && selectedInGroup.length === g.channels.length) {
      chips.push({
        key: `group-${g.id}`,
        label: g.title,
        count: g.channels.length,
        onRemove: () => {
          const remaining = selectedIds.filter((id) => !gIds.includes(id));
          if (remaining.length > 0) onChange(remaining);
        },
      });
    } else {
      for (const ch of selectedInGroup) {
        chips.push({
          key: `ch-${ch.id}`,
          label: ch.name,
          onRemove: () => toggleChannel(ch.id),
        });
      }
    }
  }

  const visibleChips = chips.slice(0, 2);
  const overflowCount = chips.length - visibleChips.length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <div
          role="button"
          tabIndex={0}
          className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs transition hover:border-brand/50"
        >
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
            <Hash className="size-3.5 shrink-0 text-brand" />
            {visibleChips.length === 0 ? (
              <span className="text-muted-foreground">Select channel(s)...</span>
            ) : (
              <>
                {visibleChips.map((chip) => (
                  <span
                    key={chip.key}
                    className="inline-flex max-w-[200px] items-center gap-1.5 rounded-md border border-border bg-card px-2 py-0.5 text-xs font-medium"
                  >
                    <span className="truncate">{chip.label}</span>
                    {chip.count !== undefined && (
                      <span className="rounded-full bg-surface-2 px-1.5 text-[10px] font-bold text-brand">
                        {chip.count}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${chip.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        chip.onRemove();
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {overflowCount > 0 && (
                  <span className="shrink-0 rounded-md bg-tint px-2 py-0.5 text-[11px] font-bold text-brand">
                    +{overflowCount} ...
                  </span>
                )}
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
            {selectedIds.length > 1 && allChannelIds[0] && (
              <button
                type="button"
                aria-label="Reset to single channel"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange([selectedIds[0] ?? allChannelIds[0]!]);
                }}
                className="rounded p-0.5 hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
            <ChevronDown className="size-4" />
          </div>
        </div>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] overflow-hidden p-0"
      >
        <div className="max-h-72 overflow-y-auto">
          <label className="flex cursor-pointer items-center gap-2.5 border-b border-border bg-tint/40 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-brand">
            <Checkbox
              checked={allSelected ? true : someSelected ? 'indeterminate' : false}
              onCheckedChange={toggleAll}
              className="rounded-[4px]"
            />
            <span>Select All ({allChannelIds.length})</span>
          </label>

          <div className="divide-y divide-border/50 p-1.5">
            {groups.length === 1 ? (
              <div className="space-y-0.5 py-1">
                {groups[0]!.channels.map((ch) => (
                  <label
                    key={ch.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-xs hover:bg-surface-2"
                  >
                    <Checkbox
                      checked={selectedIds.includes(ch.id)}
                      onCheckedChange={() => toggleChannel(ch.id)}
                      className="rounded-[4px]"
                    />
                    <span className="truncate font-medium"># {ch.name}</span>
                  </label>
                ))}
              </div>
            ) : (
              groups.map((g) => {
                const isOpen = expanded[g.id] ?? true;
                const gAll = g.channels.every((c) => selectedIds.includes(c.id));
                const gSome = g.channels.some((c) => selectedIds.includes(c.id)) && !gAll;

                return (
                  <div key={g.id} className="py-1">
                    <div className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-surface-2">
                      <label className="flex flex-1 cursor-pointer items-center gap-2.5 text-xs font-semibold">
                        <Checkbox
                          checked={gAll ? true : gSome ? 'indeterminate' : false}
                          onCheckedChange={() => toggleGroup(g)}
                          className="rounded-[4px]"
                        />
                        <span className="truncate">{g.title}</span>
                      </label>
                      <button
                        type="button"
                        aria-label={isOpen ? 'Collapse section' : 'Expand section'}
                        onClick={() => setExpanded((prev) => ({ ...prev, [g.id]: !isOpen }))}
                        className="rounded p-1 text-muted-foreground hover:text-foreground"
                      >
                        {isOpen ? (
                          <ChevronUp className="size-3.5" />
                        ) : (
                          <ChevronDown className="size-3.5" />
                        )}
                      </button>
                    </div>

                    {isOpen && (
                      <div className="ml-6 mt-0.5 space-y-0.5">
                        {g.channels.map((ch) => (
                          <label
                            key={ch.id}
                            className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-xs hover:bg-surface-2"
                          >
                            <Checkbox
                              checked={selectedIds.includes(ch.id)}
                              onCheckedChange={() => toggleChannel(ch.id)}
                              className="rounded-[4px]"
                            />
                            <span className="truncate font-medium"># {ch.name}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
