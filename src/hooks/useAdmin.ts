import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import type { ThumbArt } from '@/data/courses';
import { apiFetch } from '@/lib/api-client';
import { useAuthSession } from '@/lib/auth-session';

export interface AdminRole {
  id: string;
  slug: string;
  name: string;
  rank: number;
}

export interface AdminResource {
  id: string;
  title: string;
  fileName: string;
  mimeType: string;
}

export interface AdminLesson {
  id: string;
  title: string;
  description: string | null;
  durationSeconds: number;
  practicePrompt: string | null;
  videoProviderId: string | null;
  isFreePreview: boolean;
  position: number;
  /** Learners with watch time on this lesson. Deleting it stops counting their progress. */
  learnerCount: number;
  resources: AdminResource[];
}

export interface AdminModule {
  id: string;
  title: string;
  description: string | null;
  position: number;
  unlockAfterDays: number;
  lessons: AdminLesson[];
}

export interface AdminCourse {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  minRoleRank: number;
  status: 'draft' | 'published' | 'archived';
  metadata: {
    structure?: string;
    duration?: string;
    program?: string;
    cta?: string;
    art?: ThumbArt;
    customArtUrl?: string;
    badge?: string;
    isNew?: boolean;
    price?: string;
    mentor?: string;
    accessDurationDays?: number;
  };
  customArtPreviewUrl?: string;
  resources: AdminResource[];
  modules: AdminModule[];
}

export type PolicyMediaRule =
  'none' | 'optional' | 'photo_only' | 'photo_required' | 'video_required' | 'media_required';

export interface AdminPolicyConfig {
  posting: {
    allowLearnerPosts: boolean;
    requireTitle: boolean;
    requireDescription: boolean;
    minDescriptionLength?: number;
    mediaRule: PolicyMediaRule;
    maxAttachments?: number;
  };
  reactions: {
    allowLikes: boolean;
    allowComments: boolean;
    showLikeCount: boolean;
    showCommentCount: boolean;
  };
}

export interface AdminPolicy {
  id: string;
  slug: string;
  name: string;
  description: string;
  policyType: string;
  config: AdminPolicyConfig;
}

export interface AdminChannel {
  id: string;
  sectionId: string;
  slug: string;
  name: string;
  description: string;
  minRoleRank: number;
  minWriteRoleRank: number;
  position: number;
  policyId: string | null;
  policyName: string | null;
}

export interface AdminSection {
  id: string;
  slug: string;
  name: string;
  tag: string | null;
  hasNew: boolean;
  visibility: 'rank' | 'permission' | 'public';
  minRoleRank: number;
  position: number;
  channels: AdminChannel[];
}

export function useAdminRoles() {
  const session = useAuthSession();
  const canAdmin = Boolean(session?.user.permissions?.includes('admin:access'));
  return useQuery({
    queryKey: ['admin-roles'],
    enabled: !isLovableMode && !!session?.accessToken && canAdmin,
    queryFn: () => apiFetch<{ roles: AdminRole[] }>('/api/v1/admin/roles'),
  });
}

export function useAdminCourses() {
  const session = useAuthSession();
  const canAdmin = Boolean(session?.user.permissions?.includes('admin:access'));
  return useQuery({
    queryKey: ['admin-courses'],
    enabled: !isLovableMode && !!session?.accessToken && canAdmin,
    queryFn: () => apiFetch<{ courses: AdminCourse[] }>('/api/v1/admin/courses'),
  });
}

export function useAdminCourseMutations() {
  const qc = useQueryClient();
  const invalidate = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['admin-courses'] }),
      qc.invalidateQueries({ queryKey: ['courses'] }),
      qc.invalidateQueries({ queryKey: ['course-detail'] }),
    ]);
  };

  const createCourse = useMutation({
    mutationFn: (body: {
      title: string;
      description?: string | null;
      minRoleRank: number;
      status: 'draft' | 'published' | 'archived';
      metadata?: AdminCourse['metadata'];
    }) =>
      apiFetch('/api/v1/admin/courses', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const updateCourse = useMutation({
    mutationFn: ({
      courseId,
      ...body
    }: {
      courseId: string;
      title?: string;
      description?: string | null;
      minRoleRank?: number;
      status?: 'draft' | 'published' | 'archived';
      metadata?: AdminCourse['metadata'];
    }) =>
      apiFetch(`/api/v1/admin/courses/${encodeURIComponent(courseId)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const deleteCourse = useMutation({
    mutationFn: (courseId: string) =>
      apiFetch(`/api/v1/admin/courses/${encodeURIComponent(courseId)}`, {
        method: 'DELETE',
      }),
    onSuccess: invalidate,
  });

  const createModule = useMutation({
    mutationFn: ({
      courseId,
      ...body
    }: {
      courseId: string;
      title: string;
      description?: string | null;
      unlockAfterDays?: number;
    }) =>
      apiFetch(`/api/v1/admin/courses/${encodeURIComponent(courseId)}/modules`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const updateModule = useMutation({
    mutationFn: ({
      moduleId,
      ...body
    }: {
      moduleId: string;
      title?: string;
      description?: string | null;
      unlockAfterDays?: number;
    }) =>
      apiFetch(`/api/v1/admin/modules/${encodeURIComponent(moduleId)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const deleteModule = useMutation({
    mutationFn: (moduleId: string) =>
      apiFetch(`/api/v1/admin/modules/${encodeURIComponent(moduleId)}`, {
        method: 'DELETE',
      }),
    onSuccess: invalidate,
  });

  const createLesson = useMutation({
    mutationFn: ({
      moduleId,
      ...body
    }: {
      moduleId: string;
      title: string;
      description?: string | null;
      durationSeconds?: number;
      practicePrompt?: string | null;
      isFreePreview?: boolean;
      position?: number;
    }) =>
      apiFetch(`/api/v1/admin/modules/${encodeURIComponent(moduleId)}/lessons`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const updateLesson = useMutation({
    mutationFn: ({
      lessonId,
      ...body
    }: {
      lessonId: string;
      moduleId?: string;
      title?: string;
      description?: string | null;
      durationSeconds?: number;
      practicePrompt?: string | null;
      isFreePreview?: boolean;
      position?: number;
    }) =>
      apiFetch(`/api/v1/admin/lessons/${encodeURIComponent(lessonId)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const reorderModules = useMutation({
    mutationFn: ({ courseId, moduleIds }: { courseId: string; moduleIds: string[] }) =>
      apiFetch(`/api/v1/admin/courses/${encodeURIComponent(courseId)}/modules/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ moduleIds }),
      }),
    onSuccess: invalidate,
  });

  const reorderLessons = useMutation({
    mutationFn: ({ moduleId, lessonIds }: { moduleId: string; lessonIds: string[] }) =>
      apiFetch(`/api/v1/admin/modules/${encodeURIComponent(moduleId)}/lessons/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ lessonIds }),
      }),
    onSuccess: invalidate,
  });

  /**
   * Refused with 409 LESSON_HAS_PROGRESS when learners have already watched the
   * lesson, so the caller can confirm before destroying what their progress
   * counts towards. Pass force to go ahead.
   */
  const deleteLesson = useMutation({
    mutationFn: ({ lessonId, force = false }: { lessonId: string; force?: boolean }) =>
      apiFetch(
        `/api/v1/admin/lessons/${encodeURIComponent(lessonId)}${force ? '?force=true' : ''}`,
        { method: 'DELETE' },
      ),
    onSuccess: invalidate,
  });

  const attachResource = useMutation({
    mutationFn: async (input: {
      targetType: 'course' | 'lesson';
      targetId: string;
      file: File;
      title?: string;
    }) => {
      const mimeType = input.file.type || 'application/pdf';
      const presign = await apiFetch<{ uploadUrl: string; objectKey: string; bucket: string }>(
        '/api/v1/admin/resources/presign',
        {
          method: 'POST',
          body: JSON.stringify({
            targetType: input.targetType,
            targetId: input.targetId,
            fileName: input.file.name,
            mimeType,
          }),
        },
      );
      const putRes = await fetch(presign.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': mimeType },
        body: input.file,
      });
      if (!putRes.ok) {
        throw new Error(`Resource upload failed (${putRes.status})`);
      }
      return apiFetch<{ resource: AdminResource }>('/api/v1/admin/resources', {
        method: 'POST',
        body: JSON.stringify({
          targetType: input.targetType,
          targetId: input.targetId,
          title: input.title?.trim() || input.file.name.replace(/\.[^.]+$/, ''),
          bucket: presign.bucket,
          objectKey: presign.objectKey,
          fileName: input.file.name,
          mimeType,
          sizeBytes: input.file.size,
        }),
      });
    },
    onSuccess: invalidate,
  });

  const deleteResource = useMutation({
    mutationFn: (resourceId: string) =>
      apiFetch(`/api/v1/admin/resources/${encodeURIComponent(resourceId)}`, {
        method: 'DELETE',
      }),
    onSuccess: invalidate,
  });

  const uploadCourseCover = useMutation({
    mutationFn: async (file: File) => {
      const mimeType = file.type || 'image/jpeg';
      const presign = await apiFetch<{ uploadUrl: string; objectKey: string; bucket: string }>(
        '/api/v1/admin/courses/cover-presign',
        {
          method: 'POST',
          body: JSON.stringify({
            fileName: file.name,
            mimeType,
          }),
        },
      );
      const putRes = await fetch(presign.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': mimeType },
        body: file,
      });
      if (!putRes.ok) {
        throw new Error(`Cover upload failed (${putRes.status})`);
      }
      return { objectKey: presign.objectKey };
    },
  });

  return {
    createCourse,
    updateCourse,
    deleteCourse,
    createModule,
    updateModule,
    deleteModule,
    reorderModules,
    createLesson,
    updateLesson,
    deleteLesson,
    reorderLessons,
    attachResource,
    deleteResource,
    uploadCourseCover,
  };
}

export function useAdminCommunity() {
  const session = useAuthSession();
  const canAdmin = Boolean(session?.user.permissions?.includes('admin:access'));
  return useQuery({
    queryKey: ['admin-community'],
    enabled: !isLovableMode && !!session?.accessToken && canAdmin,
    queryFn: () =>
      apiFetch<{ sections: AdminSection[]; policies: AdminPolicy[] }>('/api/v1/admin/community'),
  });
}

export function useAdminCommunityMutations() {
  const qc = useQueryClient();
  const invalidate = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['admin-community'] }),
      qc.invalidateQueries({ queryKey: ['community-sections'] }),
      qc.invalidateQueries({ queryKey: ['community-policies'] }),
    ]);
  };

  const createSection = useMutation({
    mutationFn: (body: {
      name: string;
      tag?: string | null;
      hasNew?: boolean;
      visibility?: 'rank' | 'permission' | 'public';
      minRoleRank: number;
    }) =>
      apiFetch('/api/v1/admin/community/sections', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const updateSection = useMutation({
    mutationFn: ({
      sectionId,
      ...body
    }: {
      sectionId: string;
      name?: string;
      tag?: string | null;
      hasNew?: boolean;
      visibility?: 'rank' | 'permission' | 'public';
      minRoleRank?: number;
    }) =>
      apiFetch(`/api/v1/admin/community/sections/${encodeURIComponent(sectionId)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const deleteSection = useMutation({
    mutationFn: (sectionId: string) =>
      apiFetch(`/api/v1/admin/community/sections/${encodeURIComponent(sectionId)}`, {
        method: 'DELETE',
      }),
    onSuccess: invalidate,
  });

  const createChannel = useMutation({
    mutationFn: (body: {
      sectionId: string;
      name: string;
      description?: string;
      policyId?: string | null;
      minRoleRank: number;
      minWriteRoleRank: number;
    }) =>
      apiFetch('/api/v1/admin/community/channels', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const updateChannel = useMutation({
    mutationFn: ({
      channelId,
      ...body
    }: {
      channelId: string;
      sectionId?: string;
      name?: string;
      description?: string;
      policyId?: string | null;
      minRoleRank?: number;
      minWriteRoleRank?: number;
      position?: number;
    }) =>
      apiFetch(`/api/v1/admin/community/channels/${encodeURIComponent(channelId)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const reorderSections = useMutation({
    mutationFn: (sectionIds: string[]) =>
      apiFetch('/api/v1/admin/community/sections/reorder', {
        method: 'PATCH',
        body: JSON.stringify({ sectionIds }),
      }),
    onSuccess: invalidate,
  });

  const reorderChannels = useMutation({
    mutationFn: ({ sectionId, channelIds }: { sectionId: string; channelIds: string[] }) =>
      apiFetch(
        `/api/v1/admin/community/sections/${encodeURIComponent(sectionId)}/channels/reorder`,
        {
          method: 'PATCH',
          body: JSON.stringify({ channelIds }),
        },
      ),
    onSuccess: invalidate,
  });

  const deleteChannel = useMutation({
    mutationFn: (channelId: string) =>
      apiFetch(`/api/v1/admin/community/channels/${encodeURIComponent(channelId)}`, {
        method: 'DELETE',
      }),
    onSuccess: invalidate,
  });

  const createPolicy = useMutation({
    mutationFn: (body: { name: string; description?: string; config: AdminPolicyConfig }) =>
      apiFetch('/api/v1/admin/community/policies', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const updatePolicy = useMutation({
    mutationFn: ({
      policyId,
      ...body
    }: {
      policyId: string;
      name?: string;
      description?: string;
      config?: AdminPolicyConfig;
    }) =>
      apiFetch(`/api/v1/admin/community/policies/${encodeURIComponent(policyId)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const deletePolicy = useMutation({
    mutationFn: (policyId: string) =>
      apiFetch(`/api/v1/admin/community/policies/${encodeURIComponent(policyId)}`, {
        method: 'DELETE',
      }),
    onSuccess: invalidate,
  });

  return {
    createSection,
    updateSection,
    deleteSection,
    reorderSections,
    createChannel,
    updateChannel,
    deleteChannel,
    reorderChannels,
    createPolicy,
    updatePolicy,
    deletePolicy,
  };
}

export interface AdminUserRole {
  slug: string;
  name: string;
  rank: number;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  headline: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  roles: AdminUserRole[];
  maxRank: number;
}

export interface AdminRoleRbac {
  slug: string;
  name: string;
  rank: number;
  isSystem: boolean;
  permissionKeys: string[];
  userCount: number;
}

export interface AdminPermission {
  key: string;
  module: string;
  description: string;
}

export function useAdminUsers() {
  const session = useAuthSession();
  return useQuery({
    queryKey: ['admin', 'users'],
    enabled: !isLovableMode && !!session?.accessToken,
    queryFn: () => apiFetch<{ users: AdminUser[] }>('/api/v1/admin/users'),
  });
}

export function useAdminRbac() {
  const session = useAuthSession();
  return useQuery({
    queryKey: ['admin', 'rbac'],
    enabled: !isLovableMode && !!session?.accessToken,
    queryFn: () =>
      apiFetch<{ roles: AdminRoleRbac[]; permissions: AdminPermission[] }>('/api/v1/admin/rbac'),
  });
}

export function useAdminRbacMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    void queryClient.invalidateQueries({ queryKey: ['admin', 'rbac'] });
    void queryClient.invalidateQueries({ queryKey: ['admin', 'roles'] });
  };

  const createUser = useMutation({
    mutationFn: (body: {
      email: string;
      firstName?: string;
      lastName?: string;
      roleSlugs: string[];
    }) =>
      apiFetch<{ user: AdminUser }>('/api/v1/admin/users', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const updateUserRoles = useMutation({
    mutationFn: ({ userId, roleSlugs }: { userId: string; roleSlugs: string[] }) =>
      apiFetch(`/api/v1/admin/users/${encodeURIComponent(userId)}/roles`, {
        method: 'PATCH',
        body: JSON.stringify({ roleSlugs }),
      }),
    onSuccess: invalidate,
  });

  const updateUserStatus = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      apiFetch(`/api/v1/admin/users/${encodeURIComponent(userId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: invalidate,
  });

  /**
   * Creates a role.
   *
   * Roles are data — what one opens is whatever courses and channels list
   * it — so making one is safe. Permissions are not creatable anywhere: the
   * API checks keys it names in its own source, so one invented here would
   * be a key nothing reads.
   */
  const createRole = useMutation({
    mutationFn: (body: { slug: string; name: string; permissionKeys?: string[] }) =>
      apiFetch('/api/v1/admin/roles', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  /** Renames a role. Its grants and everything it opens are untouched. */
  const renameRole = useMutation({
    mutationFn: ({ slug, ...body }: { slug: string; name?: string; newSlug?: string }) =>
      apiFetch(`/api/v1/admin/roles/${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: body.name, slug: body.newSlug }),
      }),
    onSuccess: invalidate,
  });

  const updateRolePermissions = useMutation({
    mutationFn: ({ slug, permissionKeys }: { slug: string; permissionKeys: string[] }) =>
      apiFetch(`/api/v1/admin/roles/${encodeURIComponent(slug)}/permissions`, {
        method: 'PUT',
        body: JSON.stringify({ permissionKeys }),
      }),
    onSuccess: invalidate,
  });

  return {
    createUser,
    updateUserRoles,
    updateUserStatus,
    updateRolePermissions,
    createRole,
    renameRole,
  };
}

/* ------------------------------------------------------------------ *
 * Workshops: paid seats, abandoned attempts, and interest sign-ups.
 * ------------------------------------------------------------------ */

export interface AdminWorkshopRegistration {
  id: string;
  program: string;
  programTitle: string;
  fullName: string;
  email: string;
  whatsapp: string;
  skillLevel: string | null;
  amountInr: number | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  /** `paid` once the money cleared; `pending` or `failed` otherwise. */
  status: string;
  passId: string | null;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface AdminProgramInterest {
  id: string;
  program: string;
  programTitle: string;
  fullName: string;
  email: string;
  whatsapp: string;
  skillLevel: string | null;
  /** The address already belongs to an account: an existing learner, not a new lead. */
  hasAccount: boolean;
  source: string | null;
  contactedAt: string | null;
  notes: string | null;
  createdAt: string;
}

/** A thing people can register for: its price, whether it is open, what it grants. */
export interface AdminProgram {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  priceInr: number;
  /** Strike-through price, display only. */
  mrpInr: number | null;
  /** `open` takes payment; `closed` collects interest instead. */
  registrationMode: 'open' | 'closed';
  /** The SVK in SVK-1006. */
  passPrefix: string;
  accessDurationDays: number | null;
  isActive: boolean;
  /** Roles a paid registration grants. Empty means it grants nothing. */
  roleSlugs: string[];
  createdAt: string;
}

/** Everything a registration set needs, sent whole on both create and update. */
export interface AdminProgramInput {
  slug: string;
  title: string;
  description?: string | null;
  priceInr: number;
  mrpInr?: number | null;
  registrationMode: 'open' | 'closed';
  passPrefix: string;
  accessDurationDays?: number | null;
  isActive: boolean;
  roleSlugs: string[];
}

export function useAdminPrograms() {
  const session = useAuthSession();
  const canAdmin = Boolean(session?.user.permissions?.includes('admin:access'));
  return useQuery({
    queryKey: ['admin-programs'],
    enabled: !isLovableMode && !!session?.accessToken && canAdmin,
    queryFn: () => apiFetch<{ programs: AdminProgram[] }>('/api/v1/admin/workshops/programs'),
  });
}

export function useAdminProgramMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-programs'] });
  };

  const createProgram = useMutation({
    mutationFn: (body: AdminProgramInput) =>
      apiFetch<{ id: string }>('/api/v1/admin/workshops/programs', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  const updateProgram = useMutation({
    mutationFn: ({ id, ...body }: AdminProgramInput & { id: string }) =>
      apiFetch(`/api/v1/admin/workshops/programs/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });

  return { createProgram, updateProgram };
}

export function useAdminWorkshopRegistrations() {
  const session = useAuthSession();
  const canAdmin = Boolean(session?.user.permissions?.includes('admin:access'));
  return useQuery({
    queryKey: ['admin-workshop-registrations'],
    enabled: !isLovableMode && !!session?.accessToken && canAdmin,
    queryFn: () =>
      apiFetch<{ registrations: AdminWorkshopRegistration[] }>(
        '/api/v1/admin/workshops/registrations',
      ),
  });
}

export function useAdminProgramInterests() {
  const session = useAuthSession();
  const canAdmin = Boolean(session?.user.permissions?.includes('admin:access'));
  return useQuery({
    queryKey: ['admin-program-interests'],
    enabled: !isLovableMode && !!session?.accessToken && canAdmin,
    queryFn: () =>
      apiFetch<{ interests: AdminProgramInterest[] }>('/api/v1/admin/workshops/interests'),
  });
}
