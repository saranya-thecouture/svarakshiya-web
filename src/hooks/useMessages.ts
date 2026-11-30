import { isLovableMode } from '@/config/env';
import { THREADS_MOCK } from '@/mocks/community.mock';

export function useMessageThreads() {
  if (isLovableMode) {
    return { data: THREADS_MOCK, isLoading: false };
  }
  // TODO: Replace with GET /api/v1/messages/threads when svarakshiya-core messaging is live
  return { data: THREADS_MOCK, isLoading: false };
}
