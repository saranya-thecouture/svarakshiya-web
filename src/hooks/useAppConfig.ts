import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import { apiFetch } from '@/lib/api-client';
import { useAuthSession } from '@/lib/auth-session';

export interface RuntimeAppConfig {
  flags: Record<string, unknown>;
  preferences: Record<string, unknown>;
}

export interface AdminFeatureFlag {
  id: number;
  key: string;
  value: string;
  valueType: 'boolean' | 'string' | 'number' | 'json';
  description: string | null;
  updatedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAppPreference {
  id: number;
  key: string;
  value: string;
  valueType: 'string' | 'number' | 'boolean' | 'json' | 'template_key';
  description: string | null;
  updatedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTemplate {
  id: number;
  key: string;
  name: string;
  channel: 'email' | 'sms' | 'whatsapp';
  subject: string | null;
  bodyHtml: string | null;
  bodyText: string;
  externalTemplateId: string | null;
  variables: string[];
  isActive: boolean;
  updatedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

const DEFAULT_CONFIG: RuntimeAppConfig = {
  flags: {
    dm_enabled: true,
    support_chat_enabled: true,
    course_resources_enabled: false,
    signup_otp_required: false,
  },
  preferences: {},
};

export function useAppConfig() {
  return useQuery<RuntimeAppConfig>({
    queryKey: ['app-config'],
    queryFn: async () => {
      if (isLovableMode) return DEFAULT_CONFIG;
      return apiFetch<RuntimeAppConfig>('/api/v1/config');
    },
    staleTime: 30_000,
    placeholderData: DEFAULT_CONFIG,
  });
}

export function useFeatureFlag(key: string, fallback = true): boolean {
  const { data } = useAppConfig();
  const raw = data?.flags?.[key];
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'string') return raw.trim().toLowerCase() === 'true';
  return fallback;
}

export function useAdminFeatureFlags() {
  const session = useAuthSession();
  return useQuery<{ flags: AdminFeatureFlag[] }>({
    queryKey: ['admin', 'feature-flags'],
    queryFn: () => apiFetch<{ flags: AdminFeatureFlag[] }>('/api/v1/admin/feature-flags'),
    enabled: !isLovableMode && Boolean(session?.accessToken),
  });
}

export function useCreateFeatureFlag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      key: string;
      value: string;
      valueType: AdminFeatureFlag['valueType'];
      description?: string;
    }) =>
      apiFetch<{ key: string }>('/api/v1/admin/feature-flags', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'feature-flags'] });
      void qc.invalidateQueries({ queryKey: ['app-config'] });
    },
  });
}

export function useUpdateFeatureFlag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      key,
      ...body
    }: {
      key: string;
      value?: string;
      valueType?: AdminFeatureFlag['valueType'];
      description?: string | null;
    }) =>
      apiFetch<{ ok: boolean }>(`/api/v1/admin/feature-flags/${encodeURIComponent(key)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'feature-flags'] });
      void qc.invalidateQueries({ queryKey: ['app-config'] });
    },
  });
}

export function useDeleteFeatureFlag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: string) =>
      apiFetch<{ ok: boolean }>(`/api/v1/admin/feature-flags/${encodeURIComponent(key)}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'feature-flags'] });
      void qc.invalidateQueries({ queryKey: ['app-config'] });
    },
  });
}

export function useAdminAppPreferences() {
  const session = useAuthSession();
  return useQuery<{ preferences: AdminAppPreference[] }>({
    queryKey: ['admin', 'app-preferences'],
    queryFn: () => apiFetch<{ preferences: AdminAppPreference[] }>('/api/v1/admin/app-preferences'),
    enabled: !isLovableMode && Boolean(session?.accessToken),
  });
}

export function useCreateAppPreference() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      key: string;
      value: string;
      valueType: AdminAppPreference['valueType'];
      description?: string;
    }) =>
      apiFetch<{ key: string }>('/api/v1/admin/app-preferences', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'app-preferences'] });
      void qc.invalidateQueries({ queryKey: ['app-config'] });
    },
  });
}

export function useUpdateAppPreference() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      key,
      ...body
    }: {
      key: string;
      value?: string;
      valueType?: AdminAppPreference['valueType'];
      description?: string | null;
    }) =>
      apiFetch<{ ok: boolean }>(`/api/v1/admin/app-preferences/${encodeURIComponent(key)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'app-preferences'] });
      void qc.invalidateQueries({ queryKey: ['app-config'] });
    },
  });
}

export function useDeleteAppPreference() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: string) =>
      apiFetch<{ ok: boolean }>(`/api/v1/admin/app-preferences/${encodeURIComponent(key)}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'app-preferences'] });
      void qc.invalidateQueries({ queryKey: ['app-config'] });
    },
  });
}

export function useAdminTemplates() {
  const session = useAuthSession();
  return useQuery<{ templates: AdminTemplate[] }>({
    queryKey: ['admin', 'templates'],
    queryFn: () => apiFetch<{ templates: AdminTemplate[] }>('/api/v1/admin/templates'),
    enabled: !isLovableMode && Boolean(session?.accessToken),
  });
}

export function useCreateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      key: string;
      name: string;
      channel: AdminTemplate['channel'];
      subject?: string;
      bodyHtml?: string;
      bodyText: string;
      externalTemplateId?: string;
      variables?: string[];
      isActive?: boolean;
    }) =>
      apiFetch<{ key: string }>('/api/v1/admin/templates', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'templates'] });
    },
  });
}

export function useUpdateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      key,
      ...body
    }: {
      key: string;
      name?: string;
      channel?: AdminTemplate['channel'];
      subject?: string | null;
      bodyHtml?: string | null;
      bodyText?: string;
      externalTemplateId?: string | null;
      variables?: string[];
      isActive?: boolean;
    }) =>
      apiFetch<{ ok: boolean }>(`/api/v1/admin/templates/${encodeURIComponent(key)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'templates'] });
    },
  });
}

export function useDeleteTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: string) =>
      apiFetch<{ ok: boolean }>(`/api/v1/admin/templates/${encodeURIComponent(key)}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'templates'] });
    },
  });
}

export function useTestSendTemplate() {
  return useMutation({
    mutationFn: ({ key, to, from }: { key: string; to: string; from?: string }) =>
      apiFetch<{ delivered: boolean; mode: string; templateKey: string }>(
        `/api/v1/admin/templates/${encodeURIComponent(key)}/test-send`,
        { method: 'POST', body: JSON.stringify({ to, ...(from ? { from } : {}) }) },
      ),
  });
}
