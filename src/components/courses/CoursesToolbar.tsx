import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCourseFiltersMeta } from '@/hooks/useCourses';
import type { CourseFilters, SearchScope, StatusFilter } from '@/lib/course-filters';
import { FilterModal } from './FilterModal';

const SCOPES: { value: SearchScope; label: string; placeholder: string }[] = [
  {
    value: 'course',
    label: 'Course',
    placeholder: 'Search by course title, drafting formula, or module...',
  },
  {
    value: 'module',
    label: 'Module',
    placeholder: 'Search modules, e.g. armhole curves or measurements...',
  },
  {
    value: 'lesson',
    label: 'Lesson',
    placeholder: 'Search lessons, e.g. katori cup or sleeve cap...',
  },
];

const STATUSES: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'expired', label: 'Expired' },
  { value: 'locked', label: 'Locked / Upgrade' },
];

interface Props {
  filters: CourseFilters;
  onChange: (patch: Partial<CourseFilters>) => void;
}

export function CoursesToolbar({ filters, onChange }: Props) {
  const { programs: PROGRAMS, durations: DURATIONS } = useCourseFiltersMeta();
  const scope = SCOPES.find((s) => s.value === filters.scope) ?? SCOPES[0]!;
  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight">Courses &amp; Workshops</h1>
      <div className="mt-4 flex flex-col gap-2 md:flex-row md:gap-3">
        <label className="flex h-11 items-center gap-2 rounded-[10px] border border-transparent bg-surface-2 px-3 focus-within:border-brand/50 md:w-4/5">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            aria-label="Search courses"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder={scope.placeholder}
            className="w-full min-w-0 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
          />
          {filters.query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onChange({ query: '' })}
              className="rounded-full p-1 text-muted-foreground hover:bg-card"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Search scope: ${scope.label}`}
              className="flex h-11 items-center justify-between gap-2 rounded-[10px] border border-border bg-card px-4 text-sm font-semibold md:w-1/5"
            >
              {scope.label} <ChevronDown className="size-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {SCOPES.map((s) => (
              <DropdownMenuItem
                key={s.value}
                onSelect={() => onChange({ scope: s.value })}
                className="justify-between"
              >
                {s.label} {s.value === filters.scope && <Check className="size-4 text-brand" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="scrollbar-none -mx-5 mt-3.5 flex gap-2.5 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {STATUSES.map((s) => {
          const active = filters.status === s.value;
          return (
            <button
              key={s.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ status: s.value })}
              className={`h-9 shrink-0 rounded-full border px-4 text-sm transition-colors ${active ? 'border-brand bg-tint font-bold text-brand' : 'border-border bg-surface-2 font-medium hover:border-brand/40'}`}
            >
              {s.label}
            </button>
          );
        })}
        <span className="mx-1 hidden w-px shrink-0 bg-border md:block" />
        <FilterModal
          label="Program"
          title="Filter by Program"
          options={PROGRAMS}
          selected={filters.programs}
          onApply={(programs) => onChange({ programs })}
          searchable
        />
        <FilterModal
          label="Duration"
          title="Filter by Duration"
          options={DURATIONS}
          selected={filters.durations}
          onApply={(durations) => onChange({ durations })}
        />
      </div>
    </div>
  );
}
