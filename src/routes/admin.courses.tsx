import { createFileRoute } from '@tanstack/react-router';
import {
  CheckCircle2,
  FileText,
  Film,
  FolderPlus,
  GripVertical,
  Paperclip,
  Radio,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SHOW_COURSE_RESOURCES } from '@/config/features';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  useAdminCourseMutations,
  useAdminCourses,
  useAdminRoles,
  type AdminCourse,
  type AdminLesson,
  type AdminModule,
} from '@/hooks/useAdmin';
import { uploadLessonVideo } from '@/hooks/useCourses';
import { ApiError } from '@/lib/api-client';
import { confirmDialog } from '@/components/ui/confirm-dialog';

export const Route = createFileRoute('/admin/courses')({
  component: AdminCoursesPage,
});

const ART_OPTIONS = [
  'kurti',
  'vault',
  'blouse',
  'sleeve',
  'tape',
  'boutique',
  'collar',
  'custom',
] as const;

type ArtOption = (typeof ART_OPTIONS)[number];

function CoverArtField({
  art,
  onArtChange,
  customArtUrl,
  previewUrl,
  onUploadFile,
  isUploading,
  inputId,
}: {
  art: ArtOption;
  onArtChange: (art: ArtOption) => void;
  customArtUrl: string;
  previewUrl: string | null;
  onUploadFile: (file: File) => void;
  isUploading: boolean;
  inputId: string;
}) {
  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <Label>Cover Art</Label>
        <Select value={art} onValueChange={(v) => onArtChange(v as ArtOption)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ART_OPTIONS.map((a) => (
              <SelectItem key={a} value={a}>
                {a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {art === 'custom' && (
        <div className="space-y-2 rounded-lg border border-border bg-secondary/20 p-2.5">
          <Label htmlFor={inputId} className="text-xs">
            Upload Cover Image
          </Label>
          <Input
            id={inputId}
            type="file"
            accept="image/*"
            disabled={isUploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadFile(file);
            }}
            className="h-9 cursor-pointer text-xs file:mr-2 file:rounded file:border-0 file:bg-brand/15 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-brand"
          />
          {isUploading && (
            <p className="text-[11px] text-muted-foreground">Uploading cover image...</p>
          )}
          {previewUrl && (
            <div className="overflow-hidden rounded-md border border-border">
              <img
                src={previewUrl}
                alt="Custom cover preview"
                className="h-24 w-full object-cover"
              />
            </div>
          )}
          {!isUploading && customArtUrl && (
            <p className="truncate text-[11px] text-muted-foreground">Saved key: {customArtUrl}</p>
          )}
        </div>
      )}
    </div>
  );
}

function AdminCoursesPage() {
  const { data: coursesData, isLoading } = useAdminCourses();
  const { data: rolesData } = useAdminRoles();
  const mutations = useAdminCourseMutations();

  const courses = coursesData?.courses ?? [];
  const roles = rolesData?.roles ?? [];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creatingCourse, setCreatingCourse] = useState(false);

  useEffect(() => {
    if (!selectedId && courses.length > 0) {
      setSelectedId(courses[0]!.id);
    }
  }, [courses, selectedId]);

  const selectedCourse = courses.find((c) => c.id === selectedId) ?? courses[0];

  // New Course form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newRank, setNewRank] = useState('10');
  const [newStatus, setNewStatus] = useState<'draft' | 'published' | 'archived'>('published');
  const [newArt, setNewArt] = useState<ArtOption>('kurti');
  const [newCustomArtUrl, setNewCustomArtUrl] = useState('');
  const [newCustomArtPreview, setNewCustomArtPreview] = useState<string | null>(null);
  const [newMentor, setNewMentor] = useState('Saranya Rambhilash');
  const [newAccessDurationDays, setNewAccessDurationDays] = useState('0');

  const handleNewCoverUpload = async (file: File) => {
    try {
      const res = await mutations.uploadCourseCover.mutateAsync(file);
      setNewCustomArtUrl(res.objectKey);
      setNewCustomArtPreview(URL.createObjectURL(file));
      toast.success('Cover image uploaded');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload cover image');
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const res = (await mutations.createCourse.mutateAsync({
        title: newTitle.trim(),
        description: newDesc.trim() || null,
        minRoleRank: Number(newRank) || 10,
        status: newStatus,
        metadata: {
          art: newArt,
          mentor: newMentor.trim() || undefined,
          customArtUrl: newArt === 'custom' && newCustomArtUrl ? newCustomArtUrl : undefined,
          accessDurationDays:
            Number(newAccessDurationDays) > 0 ? Math.floor(Number(newAccessDurationDays)) : 0,
        },
      })) as { course: AdminCourse };
      toast.success('Course created');
      setNewTitle('');
      setNewDesc('');
      setNewAccessDurationDays('0');
      setNewArt('kurti');
      setNewCustomArtUrl('');
      setNewCustomArtPreview(null);
      setCreatingCourse(false);
      setSelectedId(res.course.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create course');
    }
  };

  if (isLoading) {
    return (
      <div className="flex py-20 justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Course List */}
      <section className="space-y-3 lg:col-span-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Courses ({courses.length})
          </h2>
          <Button
            type="button"
            size="sm"
            onClick={() => setCreatingCourse((v) => !v)}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            New Course
          </Button>
        </div>

        {creatingCourse && (
          <form
            onSubmit={handleCreateCourse}
            className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm"
          >
            <h3 className="text-sm font-bold text-foreground">Create Course</h3>
            <div className="space-y-1">
              <Label htmlFor="new-course-title">Title</Label>
              <Input
                id="new-course-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. 21-Day Kurti Mastery"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-course-desc">Description</Label>
              <Textarea
                id="new-course-desc"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={2}
                placeholder="Short overview of the course..."
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Min Tier</Label>
                <Select value={newRank} onValueChange={setNewRank}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((r) => (
                      <SelectItem key={r.id} value={String(r.rank)}>
                        {r.name} ({r.rank})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Status</Label>
                <Select
                  value={newStatus}
                  onValueChange={(v) => setNewStatus(v as 'draft' | 'published' | 'archived')}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <CoverArtField
                art={newArt}
                onArtChange={setNewArt}
                customArtUrl={newCustomArtUrl}
                previewUrl={newCustomArtPreview}
                onUploadFile={handleNewCoverUpload}
                isUploading={mutations.uploadCourseCover.isPending}
                inputId="new-course-cover-file"
              />
              <div className="space-y-1">
                <Label htmlFor="new-course-mentor">Mentor</Label>
                <Input
                  id="new-course-mentor"
                  value={newMentor}
                  onChange={(e) => setNewMentor(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-course-expiry">Access Expiry (days, 0 = never)</Label>
              <Input
                id="new-course-expiry"
                type="number"
                min={0}
                max={3650}
                value={newAccessDurationDays}
                onChange={(e) => setNewAccessDurationDays(e.target.value)}
                placeholder="0 (no expiry), e.g. 45"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCreatingCourse(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={mutations.createCourse.isPending}>
                {mutations.createCourse.isPending ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {courses.map((c) => {
            const active = selectedCourse?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                  active ? 'border-brand bg-tint/60' : 'border-border bg-card hover:bg-surface-2/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-foreground">{c.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {c.modules.length} modules •{' '}
                      {c.modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons
                    </div>
                  </div>
                  <Badge variant={c.status === 'published' ? 'default' : 'secondary'}>
                    {c.status}
                  </Badge>
                </div>
              </button>
            );
          })}
          {courses.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              No courses yet. Click &ldquo;New Course&rdquo; to create your first course.
            </p>
          )}
        </div>
      </section>

      {/* Right: Selected Course Editor */}
      <section className="lg:col-span-8">
        {selectedCourse ? (
          <CourseEditor key={selectedCourse.id} course={selectedCourse} roles={roles} />
        ) : (
          <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            Select or create a course to manage its modules and lessons.
          </div>
        )}
      </section>
    </div>
  );
}

function CourseEditor({
  course,
  roles,
}: {
  course: AdminCourse;
  roles: { id: string; slug: string; name: string; rank: number }[];
}) {
  const mutations = useAdminCourseMutations();
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description ?? '');
  const [minRoleRank, setMinRoleRank] = useState(String(course.minRoleRank));
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>(course.status);
  const [mentor, setMentor] = useState(course.metadata.mentor ?? '');
  const [art, setArt] = useState<ArtOption>(course.metadata.art ?? 'kurti');
  const [customArtUrl, setCustomArtUrl] = useState(course.metadata.customArtUrl ?? '');
  const [customArtPreview, setCustomArtPreview] = useState<string | null>(
    course.customArtPreviewUrl ?? null,
  );
  const [price, setPrice] = useState(course.metadata.price ?? '');
  const [accessDurationDays, setAccessDurationDays] = useState(
    String(course.metadata.accessDurationDays ?? 0),
  );
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleUnlockDays, setNewModuleUnlockDays] = useState('0');
  const courseResourceRef = useRef<HTMLInputElement>(null);
  const newModuleRef = useRef<HTMLInputElement>(null);
  const [dragItem, setDragItem] = useState<
    | { kind: 'module'; moduleId: string }
    | { kind: 'lesson'; lessonId: string; fromModuleId: string }
    | null
  >(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  const handleAttachCourseResource = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await mutations.attachResource.mutateAsync({
        targetType: 'course',
        targetId: course.id,
        file,
      });
      toast.success(`Attached "${file.name}" to course`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to attach resource');
    }
  };

  const handleEditCoverUpload = async (file: File) => {
    try {
      const res = await mutations.uploadCourseCover.mutateAsync(file);
      setCustomArtUrl(res.objectKey);
      setCustomArtPreview(URL.createObjectURL(file));
      toast.success('Cover image uploaded');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload cover image');
    }
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await mutations.updateCourse.mutateAsync({
        courseId: course.id,
        title: title.trim(),
        description: description.trim() || null,
        minRoleRank: Number(minRoleRank) || 10,
        status,
        metadata: {
          art,
          mentor: mentor.trim() || undefined,
          price: price.trim() || undefined,
          customArtUrl: art === 'custom' && customArtUrl ? customArtUrl : undefined,
          accessDurationDays:
            Number(accessDurationDays) > 0 ? Math.floor(Number(accessDurationDays)) : 0,
        },
      });
      toast.success('Course saved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save course');
    }
  };

  const handleDeleteCourse = async () => {
    const confirmed = await confirmDialog({
      title: `Delete course "${course.title}"?`,
      description: 'Its modules and lessons go with it, for every enrolled learner.',
      confirmLabel: 'Delete course',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await mutations.deleteCourse.mutateAsync(course.id);
      toast.success('Course deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete course');
    }
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    const moduleTitle = newModuleTitle.trim();
    if (!moduleTitle) {
      toast.error('Enter a module title first');
      newModuleRef.current?.focus();
      return;
    }
    try {
      await mutations.createModule.mutateAsync({
        courseId: course.id,
        title: moduleTitle,
        unlockAfterDays: Math.max(0, Number(newModuleUnlockDays) || 0),
      });
      setNewModuleTitle('');
      setNewModuleUnlockDays('0');
      toast.success('Module added');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add module');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveCourse}
        className="space-y-4 rounded-xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-foreground">Course Settings</h2>
            <p className="text-xs text-muted-foreground">Slug: {course.slug}</p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDeleteCourse}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="mr-1.5 size-3.5" />
              Delete
            </Button>
            <Button type="submit" size="sm" disabled={mutations.updateCourse.isPending}>
              {mutations.updateCourse.isPending ? 'Saving...' : 'Save Course'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="edit-course-title">Title</Label>
            <Input
              id="edit-course-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="edit-course-desc">Description</Label>
            <Textarea
              id="edit-course-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>
          <div className="space-y-1">
            <Label>Minimum Role Tier</Label>
            <Select value={minRoleRank} onValueChange={setMinRoleRank}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={String(r.rank)}>
                    {r.name} ({r.rank})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Status</Label>
            <Select
              value={status}
              onValueChange={(v) => setStatus(v as 'draft' | 'published' | 'archived')}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <CoverArtField
            art={art}
            onArtChange={setArt}
            customArtUrl={customArtUrl}
            previewUrl={customArtPreview}
            onUploadFile={handleEditCoverUpload}
            isUploading={mutations.uploadCourseCover.isPending}
            inputId={`course-cover-file-${course.id}`}
          />
          <div className="space-y-1">
            <Label htmlFor="edit-course-mentor">Mentor</Label>
            <Input
              id="edit-course-mentor"
              value={mentor}
              onChange={(e) => setMentor(e.target.value)}
              placeholder="Saranya Rambhilash"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-course-price">Display Price (optional)</Label>
            <Input
              id="edit-course-price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="₹1,299"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-course-expiry">Access Expiry (days, 0 = never)</Label>
            <Input
              id="edit-course-expiry"
              type="number"
              min={0}
              max={3650}
              value={accessDurationDays}
              onChange={(e) => setAccessDurationDays(e.target.value)}
              placeholder="0 (no expiry), e.g. 45"
            />
          </div>
        </div>
      </form>

      {/* Course Resources — parked, see KNOWN_ISSUES.md 1.1 / 1.2 */}
      {SHOW_COURSE_RESOURCES && (
        <div className="space-y-3 rounded-xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Course Resources ({course.resources.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                Shared PDFs or guides shown across all lessons in this course.
              </p>
            </div>
            <>
              <input
                ref={courseResourceRef}
                type="file"
                accept="application/pdf,image/*,video/*"
                onChange={handleAttachCourseResource}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={mutations.attachResource.isPending}
                onClick={() => courseResourceRef.current?.click()}
                className="gap-1.5 text-xs"
              >
                <Paperclip className="size-3.5" />
                {mutations.attachResource.isPending ? 'Uploading...' : 'Attach Resource'}
              </Button>
            </>
          </div>
          {course.resources.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {course.resources.map((res) => (
                <span
                  key={res.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2/60 px-2.5 py-1 text-xs text-foreground"
                >
                  <FileText className="size-3.5 text-brand" />
                  <span className="max-w-[200px] truncate">{res.title}</span>
                  <button
                    type="button"
                    onClick={() => void mutations.deleteResource.mutateAsync(res.id)}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label={`Remove ${res.title}`}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modules & Lessons */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Modules &amp; Lessons ({course.modules.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Drag modules to reorder, or drag lessons within or across modules.
            </p>
          </div>
          <form onSubmit={handleAddModule} className="flex flex-wrap items-center gap-2">
            <Input
              ref={newModuleRef}
              value={newModuleTitle}
              onChange={(e) => setNewModuleTitle(e.target.value)}
              placeholder="New module title..."
              aria-label="New module title"
              required
              maxLength={200}
              className="h-8 w-52 text-xs"
            />
            <Input
              type="number"
              min={0}
              max={3650}
              value={newModuleUnlockDays}
              onChange={(e) => setNewModuleUnlockDays(e.target.value)}
              placeholder="0"
              title="Unlock after (days from user registration)"
              aria-label="Unlock after days"
              className="h-8 w-20 text-xs"
            />
            <span className="text-[11px] text-muted-foreground">days</span>
            <Button type="submit" size="sm" disabled={mutations.createModule.isPending}>
              <FolderPlus className="mr-1.5 size-3.5" />
              Add Module
            </Button>
          </form>
        </div>

        <div className="space-y-3">
          {course.modules.map((mod, idx) => (
            <ModuleCard
              key={mod.id}
              courseId={course.id}
              mod={mod}
              index={idx}
              allModules={course.modules}
              dragItem={dragItem}
              dropTarget={dropTarget}
              onDragStart={setDragItem}
              onDragEnd={() => {
                setDragItem(null);
                setDropTarget(null);
              }}
              onSetDropTarget={setDropTarget}
            />
          ))}
          {course.modules.length === 0 && (
            <p className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              No modules yet. Add your first module above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

type DragItem =
  | { kind: 'module'; moduleId: string }
  | { kind: 'lesson'; lessonId: string; fromModuleId: string }
  | null;

function ModuleCard({
  courseId,
  mod,
  index,
  allModules,
  dragItem,
  dropTarget,
  onDragStart,
  onDragEnd,
  onSetDropTarget,
}: {
  courseId: string;
  mod: AdminModule;
  index: number;
  allModules: AdminModule[];
  dragItem: DragItem;
  dropTarget: string | null;
  onDragStart: (item: DragItem) => void;
  onDragEnd: () => void;
  onSetDropTarget: (id: string | null) => void;
}) {
  const mutations = useAdminCourseMutations();
  const [editing, setEditing] = useState(false);
  const [modTitle, setModTitle] = useState(mod.title);
  const [modUnlockDays, setModUnlockDays] = useState(String(mod.unlockAfterDays ?? 0));
  const [addingLesson, setAddingLesson] = useState(false);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState('0');
  const [lessonKind, setLessonKind] = useState<'recording' | 'live'>('recording');
  const [lessonSessionAt, setLessonSessionAt] = useState('');
  const [lessonDesc, setLessonDesc] = useState('');

  const handleDropOnModule = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSetDropTarget(null);
    if (!dragItem) return;

    if (dragItem.kind === 'module' && dragItem.moduleId !== mod.id) {
      const fromIdx = allModules.findIndex((m) => m.id === dragItem.moduleId);
      if (fromIdx === -1) return;
      const ids = allModules.map((m) => m.id);
      const [moved] = ids.splice(fromIdx, 1);
      ids.splice(index, 0, moved!);
      onDragEnd();
      try {
        await mutations.reorderModules.mutateAsync({ courseId, moduleIds: ids });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to reorder modules');
      }
      return;
    }

    if (dragItem.kind === 'lesson' && dragItem.fromModuleId !== mod.id) {
      const lessonId = dragItem.lessonId;
      onDragEnd();
      try {
        await mutations.updateLesson.mutateAsync({ lessonId, moduleId: mod.id });
        toast.success(`Moved lesson to "${mod.title}"`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to move lesson');
      }
    }
  };

  const handleDropOnLesson = async (targetLessonIndex: number, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSetDropTarget(null);
    if (!dragItem || dragItem.kind !== 'lesson') return;

    if (dragItem.fromModuleId === mod.id) {
      const fromIdx = mod.lessons.findIndex((l) => l.id === dragItem.lessonId);
      if (fromIdx === -1 || fromIdx === targetLessonIndex) {
        onDragEnd();
        return;
      }
      const ids = mod.lessons.map((l) => l.id);
      const [moved] = ids.splice(fromIdx, 1);
      ids.splice(targetLessonIndex, 0, moved!);
      onDragEnd();
      try {
        await mutations.reorderLessons.mutateAsync({ moduleId: mod.id, lessonIds: ids });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to reorder lessons');
      }
      return;
    }

    const lessonId = dragItem.lessonId;
    onDragEnd();
    try {
      await mutations.updateLesson.mutateAsync({
        lessonId,
        moduleId: mod.id,
        position: targetLessonIndex,
      });
      toast.success(`Moved lesson to "${mod.title}"`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to move lesson');
    }
  };

  const handleSaveModule = async () => {
    if (!modTitle.trim()) {
      toast.error('Module title cannot be empty');
      return;
    }
    try {
      await mutations.updateModule.mutateAsync({
        moduleId: mod.id,
        title: modTitle.trim(),
        unlockAfterDays: Math.max(0, Number(modUnlockDays) || 0),
      });
      setEditing(false);
      toast.success('Module updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update module');
    }
  };

  const handleDeleteModule = async () => {
    const confirmed = await confirmDialog({
      title: `Delete module "${mod.title}"?`,
      description: 'Its lessons go with it, and learner progress stops counting them.',
      confirmLabel: 'Delete module',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await mutations.deleteModule.mutateAsync(mod.id);
      toast.success('Module deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete module');
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTitle.trim()) return;
    try {
      await mutations.createLesson.mutateAsync({
        moduleId: mod.id,
        title: lessonTitle.trim(),
        description: lessonDesc.trim() || null,
        kind: lessonKind,
        // A live session has no video, so a duration would be a fiction.
        durationSeconds: lessonKind === 'live' ? 0 : Math.max(0, Number(lessonDuration) || 0),
        sessionAt:
          lessonKind === 'live' && lessonSessionAt ? new Date(lessonSessionAt).toISOString() : null,
      });
      setLessonTitle('');
      setLessonDesc('');
      setLessonDuration('0');
      setLessonKind('recording');
      setLessonSessionAt('');
      setAddingLesson(false);
      toast.success('Lesson added');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add lesson');
    }
  };

  const isModuleDropTarget = dropTarget === `mod:${mod.id}`;

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.stopPropagation();
        onDragStart({ kind: 'module', moduleId: mod.id });
      }}
      onDragEnd={onDragEnd}
      onDragOver={(e) => {
        if (!dragItem) return;
        e.preventDefault();
        onSetDropTarget(`mod:${mod.id}`);
      }}
      onDragLeave={() => {
        if (dropTarget === `mod:${mod.id}`) onSetDropTarget(null);
      }}
      onDrop={handleDropOnModule}
      className={`rounded-xl border p-4 transition-all ${
        isModuleDropTarget
          ? 'border-brand bg-tint/40 ring-2 ring-brand'
          : 'border-border bg-surface-2/40'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {editing ? (
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <Input
              value={modTitle}
              onChange={(e) => setModTitle(e.target.value)}
              className="h-8 min-w-[180px] flex-1 text-sm"
            />
            <Input
              type="number"
              min={0}
              max={3650}
              value={modUnlockDays}
              onChange={(e) => setModUnlockDays(e.target.value)}
              title="Unlock after (days from user registration)"
              aria-label="Unlock after days"
              className="h-8 w-20 text-xs"
            />
            <span className="text-[11px] text-muted-foreground">days</span>
            <Button type="button" size="sm" onClick={handleSaveModule}>
              Save
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing" />
            <span className="text-xs font-bold text-brand">M{index + 1}</span>
            <h3 className="text-sm font-bold text-foreground">{mod.title}</h3>
            {mod.unlockAfterDays > 0 && (
              <Badge variant="outline" className="text-[10px] text-amber-600 dark:text-amber-400">
                Unlocks Day {mod.unlockAfterDays}
              </Badge>
            )}
          </div>
        )}

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAddingLesson((v) => !v)}
            className="h-7 text-xs"
          >
            <Plus className="mr-1 size-3" />
            Lesson
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => setEditing(true)}
            aria-label="Edit module"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 text-destructive hover:text-destructive"
            onClick={handleDeleteModule}
            aria-label="Delete module"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {addingLesson && (
        <form
          onSubmit={handleAddLesson}
          className="mt-3 space-y-2 rounded-lg border border-border bg-card p-3"
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Input
              value={lessonTitle}
              onChange={(e) => setLessonTitle(e.target.value)}
              placeholder="Lesson title..."
              className="sm:col-span-2"
              required
            />
            {lessonKind === 'live' ? (
              <Input
                type="datetime-local"
                value={lessonSessionAt}
                onChange={(e) => setLessonSessionAt(e.target.value)}
                aria-label="Session date and time"
              />
            ) : (
              <Input
                type="number"
                min={0}
                value={lessonDuration}
                onChange={(e) => setLessonDuration(e.target.value)}
                placeholder="Duration (sec)"
              />
            )}
          </div>
          <div className="flex items-center gap-4 text-sm">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="lesson-kind"
                checked={lessonKind === 'recording'}
                onChange={() => setLessonKind('recording')}
              />
              Recording
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="lesson-kind"
                checked={lessonKind === 'live'}
                onChange={() => setLessonKind('live')}
              />
              Live session
            </label>
            {lessonKind === 'live' && (
              <span className="text-xs text-muted-foreground">
                No video. You mark it done once the session has run.
              </span>
            )}
          </div>
          <Input
            value={lessonDesc}
            onChange={(e) => setLessonDesc(e.target.value)}
            placeholder="Lesson description (optional)"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setAddingLesson(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={mutations.createLesson.isPending}>
              Add Lesson
            </Button>
          </div>
        </form>
      )}

      <ul className="mt-3 space-y-2">
        {mod.lessons.map((lesson, lIdx) => (
          <LessonRow
            key={lesson.id}
            courseId={courseId}
            currentModuleId={mod.id}
            allModules={allModules}
            lesson={lesson}
            index={lIdx}
            dragItem={dragItem}
            isDropTarget={dropTarget === `les:${lesson.id}`}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDragOver={() => onSetDropTarget(`les:${lesson.id}`)}
            onDrop={(e) => void handleDropOnLesson(lIdx, e)}
          />
        ))}
        {mod.lessons.length === 0 && (
          <li className="text-xs text-muted-foreground">
            No lessons yet — add one or drop a lesson here.
          </li>
        )}
      </ul>
    </div>
  );
}

function LessonRow({
  courseId,
  currentModuleId,
  allModules,
  lesson,
  index,
  dragItem,
  isDropTarget,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}: {
  courseId: string;
  currentModuleId: string;
  allModules: AdminModule[];
  lesson: AdminLesson;
  index: number;
  dragItem: DragItem;
  isDropTarget: boolean;
  onDragStart: (item: DragItem) => void;
  onDragEnd: () => void;
  onDragOver: () => void;
  onDrop: (e: React.DragEvent) => void;
}) {
  const mutations = useAdminCourseMutations();
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const resourceRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(lesson.title);

  /**
   * Releases a live session for everyone, or takes it back.
   *
   * Reopening is the one worth warning about: every lesson after it locks
   * again for every learner who had not got past it on their own.
   */
  const handleToggleLive = async () => {
    const completed = !lesson.liveCompletedAt;
    if (!completed) {
      const confirmed = await confirmDialog({
        title: `Reopen "${lesson.title}"?`,
        description:
          'Learners will no longer count this session as done, and the lessons after it lock again.',
        confirmLabel: 'Reopen session',
        destructive: true,
      });
      if (!confirmed) return;
    }
    try {
      await mutations.setLiveCompletion.mutateAsync({ lessonId: lesson.id, completed });
      toast.success(completed ? 'Session marked done for everyone' : 'Session reopened');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update the session');
    }
  };
  const [desc, setDesc] = useState(lesson.description ?? '');
  const [targetModId, setTargetModId] = useState(currentModuleId);

  const handleAttachLessonResource = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await mutations.attachResource.mutateAsync({
        targetType: 'lesson',
        targetId: lesson.id,
        file,
      });
      toast.success(`Attached "${file.name}" to "${lesson.title}"`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to attach resource');
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadPct(0);
    try {
      await uploadLessonVideo({
        courseId,
        lessonId: lesson.id,
        file,
        onProgress: (p) => setUploadPct(p),
      });
      toast.success(`Video uploaded for "${lesson.title}"`);
      await mutations.updateLesson.mutateAsync({ lessonId: lesson.id });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadPct(null);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Lesson title cannot be empty');
      return;
    }
    try {
      await mutations.updateLesson.mutateAsync({
        lessonId: lesson.id,
        moduleId: targetModId !== currentModuleId ? targetModId : undefined,
        title: title.trim(),
        description: desc.trim() || null,
      });
      setEditing(false);
      toast.success('Lesson updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update lesson');
    }
  };

  const handleDelete = async () => {
    // The listing already tells us who has watched this, so the first dialog can
    // state the cost instead of discovering it from a refused request.
    const watched = lesson.learnerCount ?? 0;
    const confirmed = await confirmDialog({
      title: `Delete lesson "${lesson.title}"?`,
      description:
        watched > 0
          ? `${watched} ${watched === 1 ? 'learner has' : 'learners have'} watched this lesson. Their watch history is kept, but their course progress will stop counting it.`
          : 'Nobody has watched this lesson yet.',
      confirmLabel: 'Delete lesson',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await mutations.deleteLesson.mutateAsync({ lessonId: lesson.id, force: watched > 0 });
      toast.success('Lesson deleted');
    } catch (err) {
      // Someone started watching while this page was open, so the count we showed
      // was stale. Ask again with the number the API just gave us.
      if (err instanceof ApiError && err.code === 'LESSON_HAS_PROGRESS') {
        const forced = await confirmDialog({
          title: `Delete lesson "${lesson.title}"?`,
          description: err.message,
          confirmLabel: 'Delete anyway',
          destructive: true,
        });
        if (!forced) return;
        try {
          await mutations.deleteLesson.mutateAsync({ lessonId: lesson.id, force: true });
          toast.success('Lesson deleted');
        } catch (forceErr) {
          toast.error(forceErr instanceof Error ? forceErr.message : 'Failed to delete lesson');
        }
        return;
      }
      toast.error(err instanceof Error ? err.message : 'Failed to delete lesson');
    }
  };

  return (
    <li
      draggable
      onDragStart={(e) => {
        e.stopPropagation();
        onDragStart({ kind: 'lesson', lessonId: lesson.id, fromModuleId: currentModuleId });
      }}
      onDragEnd={onDragEnd}
      onDragOver={(e) => {
        if (dragItem?.kind === 'lesson' && dragItem.lessonId !== lesson.id) {
          e.preventDefault();
          e.stopPropagation();
          onDragOver();
        }
      }}
      onDrop={onDrop}
      className={`rounded-lg border px-3 py-2.5 transition-all ${
        isDropTarget ? 'border-brand bg-tint/40 ring-2 ring-brand' : 'border-border bg-card'
      }`}
    >
      {editing ? (
        <div className="space-y-2">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} className="h-8 text-xs" />
          <Input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Description"
            className="h-8 text-xs"
          />
          {allModules.length > 1 && (
            <Select value={targetModId} onValueChange={setTargetModId}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allModules.map((m, mIdx) => (
                  <SelectItem key={m.id} value={m.id}>
                    Module M{mIdx + 1}: {m.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <GripVertical className="size-3.5 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing" />
              <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-foreground">{lesson.title}</div>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  {lesson.kind === 'live' ? (
                    <>
                      <span className="inline-flex items-center gap-1 font-semibold text-brand">
                        <Radio className="size-3" /> Live session
                      </span>
                      {lesson.liveCompletedAt ? (
                        <span className="inline-flex items-center gap-1 text-success">
                          <CheckCircle2 className="size-3" /> Session done
                        </span>
                      ) : (
                        <span>Not yet held — later lessons stay locked</span>
                      )}
                    </>
                  ) : lesson.videoProviderId ? (
                    <span className="inline-flex items-center gap-1 text-success">
                      <CheckCircle2 className="size-3" /> Video linked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Film className="size-3" /> No video
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {lesson.kind === 'live' && (
                <Button
                  type="button"
                  variant={lesson.liveCompletedAt ? 'outline' : 'default'}
                  size="sm"
                  disabled={mutations.setLiveCompletion.isPending}
                  onClick={handleToggleLive}
                  className="h-7 gap-1 text-xs"
                >
                  <Radio className="size-3" />
                  {lesson.liveCompletedAt ? 'Reopen session' : 'Mark session done'}
                </Button>
              )}
              <input
                ref={resourceRef}
                type="file"
                accept="application/pdf,image/*,video/*"
                onChange={handleAttachLessonResource}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={mutations.attachResource.isPending}
                onClick={() => resourceRef.current?.click()}
                className="h-7 gap-1 text-xs"
              >
                <Paperclip className="size-3" />
                Resource
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="video/*"
                onChange={handleUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploadPct !== null}
                onClick={() => fileRef.current?.click()}
                className="h-7 gap-1 text-xs"
              >
                <Upload className="size-3" />
                {uploadPct !== null
                  ? `${uploadPct}%`
                  : lesson.videoProviderId
                    ? 'Replace Video'
                    : 'Upload Video'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={() => setEditing(true)}
                aria-label="Edit lesson"
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 text-destructive hover:text-destructive"
                onClick={handleDelete}
                aria-label="Delete lesson"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>

          {lesson.resources.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pl-6">
              {lesson.resources.map((res) => (
                <span
                  key={res.id}
                  className="inline-flex items-center gap-1 rounded border border-border bg-surface-2/60 px-2 py-0.5 text-[11px] text-foreground"
                >
                  <FileText className="size-3 text-brand" />
                  <span className="max-w-[160px] truncate">{res.title}</span>
                  <button
                    type="button"
                    onClick={() => void mutations.deleteResource.mutateAsync(res.id)}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label={`Remove ${res.title}`}
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </li>
  );
}
