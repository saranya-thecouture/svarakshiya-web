import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import { apiFetch } from '@/lib/api-client';
import {
  getAuthSession,
  setAuthSession,
  useAuthSession,
  type AuthSession,
} from '@/lib/auth-session';

export interface PaymentPlan {
  id: string;
  slug: string;
  name: string;
  roleSlug: string;
  rank: number;
  pricePaise: number;
  currency: string;
  billingLabel: string;
  features: string[];
}

export interface PaymentOrderItem {
  id: string;
  planName: string;
  planSlug: string;
  providerOrderId: string;
  providerPaymentId: string | null;
  amountPaise: number;
  currency: string;
  status: 'created' | 'paid' | 'failed';
  paidAt: string | null;
  createdAt: string;
}

export interface AdminPlan extends PaymentPlan {
  isActive: boolean;
  sortOrder: number;
}

export function usePaymentPlans() {
  return useQuery<{
    razorpayKeyId: string | null;
    isConfigured: boolean;
    plans: PaymentPlan[];
  }>({
    queryKey: ['payment-plans'],
    queryFn: async () => {
      if (isLovableMode) {
        return { razorpayKeyId: null, isConfigured: false, plans: [] };
      }
      return apiFetch('/api/v1/payments/plans');
    },
  });
}

export function useMyPaymentOrders() {
  const session = useAuthSession();
  return useQuery<{ orders: PaymentOrderItem[] }>({
    queryKey: ['my-payment-orders'],
    queryFn: () => apiFetch('/api/v1/payments/my-orders'),
    enabled: !isLovableMode && Boolean(session?.accessToken),
  });
}

export function useCreateRazorpayOrder() {
  return useMutation({
    mutationFn: (body: { planSlug: string; courseId?: string }) =>
      apiFetch<{
        orderId: string;
        amountPaise: number;
        currency: string;
        razorpayKeyId: string;
        planName: string;
      }>('/api/v1/payments/orders', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  });
}

export function useVerifyRazorpayPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    }) =>
      apiFetch<{
        ok: boolean;
        unlockedRoleSlug: string;
        planName: string;
        alreadyPaid: boolean;
      }>('/api/v1/payments/verify', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: async () => {
      const current = getAuthSession();
      if (current?.refreshToken) {
        try {
          const refreshed = await apiFetch<AuthSession>('/api/v1/auth/refresh', {
            method: 'POST',
            body: JSON.stringify({ refreshToken: current.refreshToken }),
          });
          setAuthSession(refreshed);
        } catch {
          // Ignore transient refresh failures; queries still invalidate
        }
      }
      void qc.invalidateQueries({ queryKey: ['courses'] });
      void qc.invalidateQueries({ queryKey: ['my-profile'] });
      void qc.invalidateQueries({ queryKey: ['my-payment-orders'] });
      void qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useAdminPlans() {
  const session = useAuthSession();
  return useQuery<{ plans: AdminPlan[] }>({
    queryKey: ['admin', 'plans'],
    queryFn: () => apiFetch<{ plans: AdminPlan[] }>('/api/v1/admin/plans'),
    enabled: !isLovableMode && Boolean(session?.accessToken),
  });
}

export function useUpdateAdminPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      planId,
      ...body
    }: {
      planId: string;
      name?: string;
      pricePaise?: number;
      billingLabel?: string;
      features?: string[];
      isActive?: boolean;
    }) =>
      apiFetch<{ ok: boolean }>(`/api/v1/admin/plans/${planId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'plans'] });
      void qc.invalidateQueries({ queryKey: ['payment-plans'] });
    },
  });
}
