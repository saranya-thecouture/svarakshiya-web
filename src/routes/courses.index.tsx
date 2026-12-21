import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { EmptyState } from '@/components/common/EmptyState';
import { CourseCard } from '@/components/courses/CourseCard';
import { CoursesToolbar } from '@/components/courses/CoursesToolbar';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { useCourses } from '@/hooks/useCourses';
import { DEFAULT_FILTERS, filterCourses, type CourseFilters } from '@/lib/course-filters';

export const Route = createFileRoute('/courses/')({
  head: () => ({
    meta: [
      { title: 'Courses & Workshops — Svarakshiya Institute of Fashion Technology' },
      {
        name: 'description',
        content:
          'Your pattern-making courses, the live Kurti Masterclass on Zoom and the ₹6,995 bonus vault.',
      },
      {
        property: 'og:title',
        content: 'Courses & Workshops — Svarakshiya Institute of Fashion Technology',
      },
      {
        property: 'og:description',
        content:
          'Your pattern-making courses, the live Kurti Masterclass on Zoom and the ₹6,995 bonus vault.',
      },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: CoursesPage,
});

function CoursesPage() {
  const { data: courses } = useCourses();
  const [filters, setFilters] = useState<CourseFilters>(DEFAULT_FILTERS);
  const results = filterCourses(courses, filters);

  return (
    <>
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-5 pb-3 pt-7">
        <CoursesToolbar
          filters={filters}
          onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
        />
        {results.length === 0 ? (
          <EmptyState onReset={() => setFilters(DEFAULT_FILTERS)} />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 pb-10 pt-5 md:grid-cols-2 lg:grid-cols-3">
              {results.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </div>
            <p className="pb-9 pt-5 text-center text-sm text-muted-foreground">
              That’s it! No more courses to show.
            </p>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
