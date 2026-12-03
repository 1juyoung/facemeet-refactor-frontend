import { apiClient } from '@/app/src/shared/api/client';
import type { MeetingEmotions } from '../types';

export function getMeetingEmotions(meetingId: string): Promise<MeetingEmotions> {
  return apiClient.get<MeetingEmotions>(`/meetings/${meetingId}/emotions`);
}
