import { isLovableMode } from '@/config/env';
import { BONUSES_MOCK, MASTERCLASS_MOCK } from '@/mocks/workshops.mock';

export function useMasterclass() {
  if (isLovableMode) {
    return { data: MASTERCLASS_MOCK, isLoading: false };
  }
  // TODO: Replace with GET /api/v1/workshops/featured when svarakshiya-core supports workshops
  return { data: MASTERCLASS_MOCK, isLoading: false };
}

export function useBonuses() {
  if (isLovableMode) {
    return { data: BONUSES_MOCK, isLoading: false };
  }
  // TODO: Replace with GET /api/v1/workshops/bonuses when svarakshiya-core supports workshops
  return { data: BONUSES_MOCK, isLoading: false };
}
