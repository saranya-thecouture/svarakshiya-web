import { useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import Hls from 'hls.js';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  FileText,
  Play,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Emblem } from '@/components/layout/Brand';
import { Button } from '@/components/ui/button';
import { useAuthSession } from '@/hooks/useAuth';
import {
  fetchAttachmentSignedUrl,
  uploadLessonVideo,
  useCourseDetail,
  useLessonPlayback,
  useUpdateLessonProgress,
} from '@/hooks/useCourses';

export const Route = createFileRoute('/courses/$courseId_/learn')({
  validateSearch: z.object({
    lesson: z.string().optional(),
  }),
  head: () => ({ meta: [{ title: 'Lesson Player — Svarakshiya Fashion Academy' }] }),
  component: LessonPlayerPage,
});

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}m ${secs}s`;
}

function LessonPlayerPage() {
  const { courseId } = Route.useParams();
  const { lesson: selectedLessonId } = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const session = useAuthSession();
  const { data: course, isLoading } = useCourseDetail(courseId);
  const progressMutation = useUpdateLessonProgress(courseId);

  const allLessons = course?.modules.flatMap((m) => m.lessons) ?? [];
  const activeIndex = Math.max(
    0,
    allLessons.findIndex((l) => l.id === selectedLessonId),
  );
  const currentLesson = allLessons[activeIndex] ?? allLessons[0];
  const { data: playback } = useLessonPlayback(courseId, currentLesson?.id);

  const [activeTab, setActiveTab] = useState<'description' | 'resources'>('description');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [watermarkPos, setWatermarkPos] = useState({ top: '14%', left: '10%' });
  const [tampered, setTampered] = useState(false);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);

  const playerBoxRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Move user watermark periodically inside the player to deter screen recording
  useEffect(() => {
    const positions = [
      { top: '12%', left: '8%' },
      { top: '76%', left: '62%' },
      { top: '18%', left: '64%' },
      { top: '72%', left: '10%' },
    ];
    let i = 0;
    const id = window.setInterval(() => {
      i = (i + 1) % positions.length;
      setWatermarkPos(positions[i]!);
    }, 8000);
    return () => window.clearInterval(id);
  }, []);

  // Pause playback if someone removes the watermark element in DevTools
  useEffect(() => {
    const container = playerBoxRef.current;
    const wm = watermarkRef.current;
    if (!container || !wm) return;

    const observer = new MutationObserver(() => {
      if (!container.contains(wm)) {
        setTampered(true);
        videoRef.current?.pause();
      }
    });
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // Attach HLS.js (or native video source) when signed playback URL loads
  useEffect(() => {
    const video = videoRef.current;
    const url = playback?.playbackUrl;
    if (!video || !url || tampered) return;

    if (playback?.streamType === 'hls') {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
          maxBufferLength: 15,
          maxMaxBufferLength: 20,
        });
        hls.loadSource(url);
        hls.attachMedia(video);
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            toast.error('Video stream failed to load. Please refresh to retry.');
          }
        });
        return () => {
          hls.destroy();
        };
      }
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
        return;
      }
    }

    video.src = url;
  }, [playback?.playbackUrl, playback?.streamType, tampered]);

  if (isLoading || !course) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  const prevLesson = activeIndex > 0 ? allLessons[activeIndex - 1] : undefined;
  const nextLesson =
    activeIndex >= 0 && activeIndex < allLessons.length - 1
      ? allLessons[activeIndex + 1]
      : undefined;

  const selectLesson = (lessonId: string) => {
    void navigate({
      to: '/courses/$courseId/learn',
      params: { courseId: course.id },
      search: { lesson: lessonId },
    });
  };

  const toggleComplete = (lessonId: string, currentValue: boolean) => {
    progressMutation.mutate(
      { lessonId, isCompleted: !currentValue },
      {
        onSuccess: (res) => {
          toast.success(res.isCompleted ? 'Lesson marked complete' : 'Marked incomplete');
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const handleOpenResource = async (attachmentId: string) => {
    try {
      const url = await fetchAttachmentSignedUrl(attachmentId);
      if (url === '#') {
        toast.info('Resource preview [Lovable Mock]');
        return;
      }
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to open resource');
    }
  };

  const user = session?.user;
  const watermarkLabel = user ? `${user.email} • @${user.username}` : 'Svarakshiya Member [Demo]';
  const initials = user
    ? `${user.firstName[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'U'
    : 'PR';

  const canUploadVideo = Boolean(session?.user.permissions?.includes('admin:access'));

  const handleVideoFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !currentLesson) return;

    setUploadPercent(0);
    try {
      await uploadLessonVideo({
        courseId: course.id,
        lessonId: currentLesson.id,
        file,
        onProgress: (pct) => setUploadPercent(pct),
      });
      toast.success('Video uploaded! It will be ready to stream shortly.');
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['course-detail', course.id] }),
        qc.invalidateQueries({ queryKey: ['lesson-playback', course.id, currentLesson.id] }),
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload video');
    } finally {
      setUploadPercent(null);
    }
  };

  const lessonResources = [...(currentLesson?.resources ?? []), ...course.resources];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Dedicated Lesson Player Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-card px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/courses/$courseId"
            params={{ courseId: course.id }}
            aria-label="Back to course overview"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-foreground hover:bg-tint hover:text-brand"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <Emblem className="size-7 shrink-0" />
          <span className="truncate text-sm font-bold text-foreground">{course.title}</span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {canUploadVideo && currentLesson && (
            <>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoFileSelect}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploadPercent !== null}
                onClick={() => videoInputRef.current?.click()}
                className="gap-1.5 text-xs"
              >
                <Upload className="size-3.5" />
                {uploadPercent !== null ? `Uploading ${uploadPercent}%` : 'Upload Video'}
              </Button>
            </>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-semibold text-foreground tabular-nums">
            <CheckCircle2 className="size-3.5 text-brand" />
            {course.completedLessons} of {course.totalLessons} complete
          </span>
          <span className="flex size-8 items-center justify-center rounded-full bg-tint text-xs font-bold text-brand">
            {initials}
          </span>
        </div>
      </header>

      {/* Main Split: Video + Details | Content Sidebar */}
      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Video Stage */}
          <div
            ref={playerBoxRef}
            onContextMenu={(e) => e.preventDefault()}
            className="relative flex aspect-video max-h-[68vh] w-full items-center justify-center overflow-hidden bg-black select-none"
          >
            {tampered ? (
              <div className="flex flex-col items-center gap-2 text-center text-white">
                <ShieldAlert className="size-8 text-destructive" />
                <p className="text-sm font-semibold">Playback paused due to watermark tampering.</p>
              </div>
            ) : playback?.playbackUrl ? (
              <video
                ref={videoRef}
                controls
                controlsList="nodownload"
                playsInline
                className="h-full w-full"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-center text-white/90">
                <span className="flex size-14 items-center justify-center rounded-full bg-white/15 backdrop-blur">
                  <Play className="ml-0.5 size-6 fill-white text-white" />
                </span>
                <div>
                  <p className="text-base font-semibold">{currentLesson?.title}</p>
                  <p className="mt-0.5 text-xs text-white/60">
                    {course.mentor ?? 'Saranya Rambhilash'} •{' '}
                    {formatDuration(currentLesson?.durationSeconds ?? 0)}
                  </p>
                </div>
              </div>
            )}

            {/* Dynamic Moving User Watermark */}
            {!tampered && (
              <div
                ref={watermarkRef}
                aria-hidden="true"
                style={{ top: watermarkPos.top, left: watermarkPos.left }}
                className="pointer-events-none absolute z-10 rounded bg-black/35 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white/45 transition-all duration-1000"
              >
                {watermarkLabel}
              </div>
            )}

            {prevLesson && (
              <button
                type="button"
                aria-label="Previous lesson"
                onClick={() => selectLesson(prevLesson.id)}
                className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-md bg-black/60 p-2 text-white hover:bg-black/80"
              >
                <ChevronLeft className="size-4" />
              </button>
            )}
            {nextLesson && (
              <button
                type="button"
                aria-label="Next lesson"
                onClick={() => selectLesson(nextLesson.id)}
                className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-md bg-black/60 p-2 text-white hover:bg-black/80"
              >
                <ChevronRight className="size-4" />
              </button>
            )}
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="absolute right-3 top-3 z-20 rounded-md bg-card/90 px-2.5 py-1 text-xs font-semibold text-foreground shadow"
              >
                Show Content
              </button>
            )}
          </div>

          {/* Lesson Header & Tabs (QnA hidden for now) */}
          <div className="flex-1 px-5 py-6 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
              <h1 className="text-xl font-bold text-foreground">{currentLesson?.title}</h1>
              <div className="flex items-center gap-4">
                {currentLesson && (
                  <Button
                    type="button"
                    variant={currentLesson.isCompleted ? 'secondary' : 'default'}
                    size="sm"
                    disabled={progressMutation.isPending}
                    onClick={() => toggleComplete(currentLesson.id, currentLesson.isCompleted)}
                  >
                    {currentLesson.isCompleted ? 'Completed ✓' : 'Mark Complete'}
                  </Button>
                )}
                <nav aria-label="Lesson tabs" className="flex gap-5 text-sm font-semibold">
                  <button
                    type="button"
                    onClick={() => setActiveTab('description')}
                    className={`border-b-2 pb-1 transition-colors ${
                      activeTab === 'description'
                        ? 'border-foreground text-foreground'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Description
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('resources')}
                    className={`border-b-2 pb-1 transition-colors ${
                      activeTab === 'resources'
                        ? 'border-foreground text-foreground'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Resources ({lessonResources.length})
                  </button>
                </nav>
              </div>
            </div>

            {activeTab === 'description' ? (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {currentLesson?.description ?? 'No description available for this lesson.'}
              </p>
            ) : lessonResources.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                No downloadable resources attached to this lesson.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {lessonResources.map((res) => (
                  <li
                    key={res.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText className="size-4 shrink-0 text-brand" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-foreground">
                          {res.title}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">{res.fileName}</div>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleOpenResource(res.id)}
                    >
                      <Download className="mr-1.5 size-3.5" />
                      Open
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right Content Sidebar */}
        {sidebarOpen && (
          <aside className="w-full shrink-0 border-t border-border bg-card lg:w-80 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
              <h2 className="text-base font-bold text-foreground">Content</h2>
              <button
                type="button"
                aria-label="Hide content sidebar"
                onClick={() => setSidebarOpen(false)}
                className="rounded p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
            <div className="divide-y divide-border">
              {course.modules.map((mod) => {
                const isCollapsed = collapsed[mod.id] ?? false;
                const doneCount = mod.lessons.filter((l) => l.isCompleted).length;

                return (
                  <div key={mod.id}>
                    <button
                      type="button"
                      onClick={() => setCollapsed((p) => ({ ...p, [mod.id]: !isCollapsed }))}
                      className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-surface-2/50"
                    >
                      <div>
                        <div className="text-sm font-semibold text-foreground">{mod.title}</div>
                        <div className="text-[11px] text-muted-foreground tabular-nums">
                          {doneCount} of {mod.lessons.length}
                        </div>
                      </div>
                      <ChevronDown
                        className={`size-4 text-muted-foreground transition-transform ${
                          isCollapsed ? '-rotate-90' : ''
                        }`}
                      />
                    </button>

                    {!isCollapsed && (
                      <ul className="space-y-0.5 pb-2">
                        {mod.lessons.map((lesson, idx) => {
                          const isActive = lesson.id === currentLesson?.id;
                          return (
                            <li
                              key={lesson.id}
                              className={`flex items-center justify-between gap-2 px-4 py-2.5 transition-colors ${
                                isActive ? 'bg-tint/60' : 'hover:bg-surface-2/40'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => selectLesson(lesson.id)}
                                className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                              >
                                <span className="mt-0.5 text-xs font-semibold text-muted-foreground tabular-nums">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <div className="min-w-0">
                                  <div
                                    className={`truncate text-xs font-semibold ${
                                      isActive ? 'text-brand' : 'text-foreground'
                                    }`}
                                  >
                                    {lesson.title}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                                    Video
                                    {lesson.resources.length > 0 &&
                                      ` • Resources (${lesson.resources.length})`}
                                  </div>
                                </div>
                              </button>
                              <button
                                type="button"
                                aria-label={
                                  lesson.isCompleted ? 'Mark incomplete' : 'Mark complete'
                                }
                                onClick={() => toggleComplete(lesson.id, lesson.isCompleted)}
                                className="shrink-0 p-1 text-muted-foreground hover:text-brand"
                              >
                                {lesson.isCompleted ? (
                                  <CheckCircle2 className="size-4 text-success" />
                                ) : (
                                  <Circle className="size-4" />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
