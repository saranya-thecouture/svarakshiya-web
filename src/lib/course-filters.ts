import type { Course, Duration, Program } from "@/data/courses";

export type StatusFilter = "all" | "in-progress" | "completed" | "expired" | "locked";
export type SearchScope = "course" | "module" | "lesson";

export interface CourseFilters {
  status: StatusFilter;
  programs: Program[];
  durations: Duration[];
  query: string;
  scope: SearchScope;
}

export const DEFAULT_FILTERS: CourseFilters = {
  status: "all",
  programs: [],
  durations: [],
  query: "",
  scope: "course",
};

/** Empty program/duration lists mean "no restriction". */
export function filterCourses(courses: Course[], f: CourseFilters): Course[] {
  const q = f.query.trim().toLowerCase();
  return courses.filter((c) => {
    if (f.status !== "all" && c.status !== f.status) return false;
    if (f.programs.length > 0 && !f.programs.includes(c.program)) return false;
    if (f.durations.length > 0 && !f.durations.includes(c.duration)) return false;
    if (q) {
      const haystack =
        f.scope === "course"
          ? [c.title, c.program, c.structure]
          : [c.title, ...c.modules];
      if (!haystack.some((h) => h.toLowerCase().includes(q))) return false;
    }
    return true;
  });
}
